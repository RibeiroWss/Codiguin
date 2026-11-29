import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { randomBytes, randomInt, scryptSync, timingSafeEqual } from 'node:crypto';
import { pool } from './db.js';
import { levelOf } from './levels.js';

// Em produção, defina JWT_SECRET nas variáveis de ambiente. O valor abaixo serve só para testar no computador.
const SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';
if (!process.env.JWT_SECRET && (process.env.VERCEL || process.env.NODE_ENV === 'production')) {
  console.warn('[codiguin] JWT_SECRET não definido: defina uma frase longa e secreta nas variáveis de ambiente.');
}
const AVATARS = ['codiguin', 'gatinho', 'astro', 'panda'];

const sign = (userId) => jwt.sign({ sub: userId }, SECRET, { expiresIn: '30d' });

export function requireAuth(req, res, next) {
  try {
    const token = (req.headers.authorization ?? '').replace(/^Bearer /, '');
    req.userId = Number(jwt.verify(token, SECRET).sub);
    next();
  } catch {
    res.status(401).json({ error: 'Faça login para continuar' });
  }
}

/* ---------- Senha gerada pelo sistema: 3 primeiras letras do apelido + 5 números aleatórios ---------- */
const passwordPrefix = (nickname) =>
  nickname
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // tira acentos
    .toLowerCase()
    .replace(/[^a-z]/g, '')
    .slice(0, 3) || 'cod';            // apelido sem letras (ex.: só emoji)

const hashPassword = (pw) => {
  const salt = randomBytes(16).toString('hex');
  return `${salt}:${scryptSync(pw, salt, 32).toString('hex')}`;
};

function checkPassword(pw, stored) {
  const [salt, hash] = stored.split(':');
  const expected = Buffer.from(hash, 'hex');
  const actual = scryptSync(pw, salt, 32);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

// Gera a senha do novo usuário (cada apelido é único, então a senha fica ligada só a ele)
function generatePassword(nickname) {
  const digits = String(randomInt(0, 100000)).padStart(5, '0'); // CSPRNG
  return `${passwordPrefix(nickname)}${digits}`;
}

// Apelido já usado por alguém com cadastro? (visitantes não contam)
async function nicknameTaken(nickname) {
  const { rowCount } = await pool.query(
    `SELECT 1 FROM users WHERE lower(name) = lower($1) AND NOT is_guest LIMIT 1`,
    [nickname]
  );
  return rowCount > 0;
}

const NICK_TAKEN = 'Esse apelido já está em uso. Escolha outro ou entre com sua senha.';

/* ---------- Limite de tentativas (guardado no banco: funciona mesmo com várias instâncias, como no Vercel) ---------- */
const MAX_ATTEMPTS = 8;

async function blocked(key) {
  const { rows } = await pool.query(
    'SELECT count FROM login_attempts WHERE key = $1 AND until > now()', [key]);
  return (rows[0]?.count ?? 0) >= MAX_ATTEMPTS;
}
async function registerFailure(key) {
  await pool.query(
    `INSERT INTO login_attempts (key, count, until) VALUES ($1, 1, now() + interval '15 minutes')
     ON CONFLICT (key) DO UPDATE SET
       count = CASE WHEN login_attempts.until <= now() THEN 1 ELSE login_attempts.count + 1 END,
       until = CASE WHEN login_attempts.until <= now() THEN now() + interval '15 minutes' ELSE login_attempts.until END`,
    [key]);
}
async function clearFailures(key) {
  await pool.query(`DELETE FROM login_attempts WHERE key = $1 OR until < now() - interval '1 day'`, [key]);
}

/* ---------- Criação de perfil ---------- */
// Todo perfil novo já começa matriculado no primeiro curso
async function createUser({ name, avatar, isGuest = false, passwordHash = null }) {
  const { rows } = await pool.query(
    `INSERT INTO users (name, avatar, is_guest, password_hash)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, avatar, xp, is_guest AS "isGuest"`,
    [name, avatar, isGuest, passwordHash]
  );
  await pool.query(
    `INSERT INTO enrollments (user_id, course_id) SELECT $1, id FROM courses ORDER BY id LIMIT 1`,
    [rows[0].id]
  );
  return { ...rows[0], level: levelOf(rows[0].xp) };
}

export const authRouter = Router();

// Cadastro: o servidor gera a senha e a devolve UMA vez (só o hash fica salvo)
authRouter.post('/start', async (req, res, next) => {
  try {
    const nickname = String(req.body.nickname ?? '').trim();
    const avatar = req.body.avatar;
    if (!nickname || nickname.length > 20) {
      return res.status(400).json({ error: 'O apelido precisa ter de 1 a 20 caracteres' });
    }
    if (!AVATARS.includes(avatar)) return res.status(400).json({ error: 'Avatar inválido' });

    if (await nicknameTaken(nickname)) return res.status(409).json({ error: NICK_TAKEN });

    const password = generatePassword(nickname);
    const user = await createUser({ name: nickname, avatar, passwordHash: hashPassword(password) });
    res.status(201).json({ token: sign(user.id), user, password });
  } catch (err) {
    // Dois cadastros com o mesmo apelido ao mesmo tempo: o índice único do banco barra o segundo
    if (err.code === '23505') return res.status(409).json({ error: NICK_TAKEN });
    next(err);
  }
});

// Quem já tem cadastro volta com apelido + senha
authRouter.post('/login', async (req, res, next) => {
  try {
    const nickname = String(req.body.nickname ?? '').trim();
    const password = String(req.body.password ?? '').trim().toLowerCase();
    const key = `${req.ip}|${nickname.toLowerCase()}`;

    if (await blocked(key)) {
      return res.status(429).json({ error: 'Muitas tentativas. Espere alguns minutos e tente de novo.' });
    }

    const { rows } = await pool.query(
      `SELECT id, name, avatar, xp, is_guest AS "isGuest", password_hash
         FROM users
        WHERE lower(name) = lower($1) AND NOT is_guest AND password_hash IS NOT NULL`,
      [nickname]
    );
    // Apelido é único: só existe uma conta (e uma senha) para ele
    const match = rows[0] && checkPassword(password, rows[0].password_hash) ? rows[0] : null;
    if (!match) {
      await registerFailure(key);
      return res.status(401).json({ error: 'Apelido ou senha não conferem.' });
    }

    await clearFailures(key);
    const { password_hash, ...user } = match;
    res.json({ token: sign(user.id), user: { ...user, level: levelOf(user.xp) } });
  } catch (err) { next(err); }
});

authRouter.post('/guest', async (_req, res, next) => {
  try {
    const user = await createUser({ name: 'Visitante', avatar: 'codiguin', isGuest: true });
    res.status(201).json({ token: sign(user.id), user });
  } catch (err) { next(err); }
});

// Visitante não salva progresso: ao sair, o perfil temporário é apagado
authRouter.post('/logout', requireAuth, async (req, res, next) => {
  try {
    await pool.query('DELETE FROM users WHERE id = $1 AND is_guest', [req.userId]);
    res.json({ ok: true });
  } catch (err) { next(err); }
});
