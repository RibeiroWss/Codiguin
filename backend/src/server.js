import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pool } from './db.js';
import { authRouter, requireAuth } from './auth.js';
import { levelOf, titleOf, LEVEL_XP } from './levels.js';
import { asksForAnswer, streamGuard, REFUSAL } from './guard.js';
import { feedbackFor, summaryFor, helpFor, chatStream, lessonContextForChat, SYSTEM as AI_SYSTEM, aiEnabled, aiInfo } from './ai.js';

const app = express();
// No Vercel, o IP real do visitante vem no cabeçalho x-forwarded-for
if (process.env.VERCEL) app.set('trust proxy', true);
app.use(cors());
app.use(express.json());

// Rotas públicas de login; depois disso, tudo em /api exige token
// Diagnóstico: abra /api/health no navegador para ver se o banco está conectado e com as tabelas
app.get('/api/health', async (_req, res) => {
  const env = { DATABASE_URL: Boolean(process.env.DATABASE_URL), JWT_SECRET: Boolean(process.env.JWT_SECRET) };
  try {
    const { rows } = await pool.query(
      `SELECT t FROM unnest(ARRAY['users','courses','lessons','shop_items','login_attempts']) AS t
        WHERE to_regclass('public.' || t) IS NULL`);
    const missing = rows.map((r) => r.t);
    res.status(missing.length ? 500 : 200).json({ ok: !missing.length, env, missingTables: missing });
  } catch (err) {
    res.status(500).json({ ok: false, env, db: dbProblem(err) ?? err.message });
  }
});

app.use('/api/auth', authRouter);
app.use('/api', requireAuth);

const getUserId = (req) => req.userId;
const XP_PER_LESSON = 20;
const DIFFICULTY_LABEL = { facil: ['fácil', 'fáceis'], medio: ['médio', 'médios'], dificil: ['difícil', 'difíceis'] };
const SESSION_EXPIRED = { error: 'Sua sessão expirou. Entre de novo.' };

/* ---------- Usuário ---------- */
async function getUser(userId) {
  const { rows } = await pool.query(
    `SELECT id, name, xp, daily_goal_min AS "dailyGoal", avatar, is_guest AS "isGuest", xp_spent AS "xpSpent" FROM users WHERE id = $1`,
    [userId]
  );
  const u = rows[0];
  if (!u) return null;
  const level = levelOf(u.xp);
  // O nível usa o XP total; o saldo da loja é o XP que ainda não foi gasto
  return { ...u, level, title: titleOf(level), balance: u.xp - u.xpSpent };
}

/* ---------- Catálogo de cursos com progresso e bloqueio ---------- */
async function getCatalog(userId) {
  const [courses, rules, user] = await Promise.all([
    pool.query(
      `SELECT c.id, c.topic, c.difficulty, c.theme, c.banner_text AS "bannerText", c.title, c.minutes, c.emoji, c.summary,
              (SELECT COUNT(*)::int FROM lessons l WHERE l.course_id = c.id) AS "totalLessons",
              e.user_id IS NOT NULL                AS enrolled,
              COALESCE(e.lessons_done, 0)          AS "lessonsDone",
              e.last_accessed_at                   AS "lastAccessedAt",
              (SELECT title FROM lessons l WHERE l.course_id = c.id AND l.position = COALESCE(e.lessons_done, 0) + 1) AS "nextLesson"
         FROM courses c
         LEFT JOIN enrollments e ON e.course_id = c.id AND e.user_id = $1
        ORDER BY c.id`,
      [userId]
    ),
    pool.query(
      `SELECT difficulty, min_level AS "minLevel", required_done AS "requiredDone",
              required_difficulty AS "requiredDifficulty" FROM difficulty_rules`
    ),
    pool.query('SELECT xp FROM users WHERE id = $1', [userId]),
  ]);

  const level = levelOf(user.rows[0].xp);
  const list = courses.rows.map((c) => ({
    ...c,
    completed: c.enrolled && c.lessonsDone >= c.totalLessons,
    progress: Math.round((c.lessonsDone / c.totalLessons) * 100),
  }));

  const doneBy = {};
  for (const c of list) if (c.completed) doneBy[c.difficulty] = (doneBy[c.difficulty] ?? 0) + 1;
  const ruleOf = Object.fromEntries(rules.rows.map((r) => [r.difficulty, r]));

  return list.map((c) => {
    const lacks = [];
    const rule = ruleOf[c.difficulty];
    if (rule && !c.enrolled) { // quem já está matriculado já foi liberado
      if (level < rule.minLevel) lacks.push(`chegar ao nível ${rule.minLevel}`);
      const missing = rule.requiredDone - (doneBy[rule.requiredDifficulty] ?? 0);
      if (rule.requiredDifficulty && missing > 0) {
        const plural = missing > 1;
        lacks.push(`concluir mais ${missing} ${plural ? 'cursos' : 'curso'} ${DIFFICULTY_LABEL[rule.requiredDifficulty][plural ? 1 : 0]}`);
      }
    }
    return { ...c, locked: lacks.length > 0, lockReason: lacks.length ? `Falta ${lacks.join(' e ')}` : null };
  });
}

const byRecent = (a, b) => new Date(b.lastAccessedAt) - new Date(a.lastAccessedAt);

function pickByTab(catalog, tab) {
  const byTab = {
    in_progress: (c) => c.enrolled && !c.completed,
    completed: (c) => c.completed,
    recommended: (c) => !c.enrolled,
  };
  const rows = catalog.filter(byTab[tab] ?? byTab.in_progress);
  return tab === 'recommended' ? rows.sort((a, b) => a.locked - b.locked) : rows.sort(byRecent);
}

/* ---------- Sequência, semana e estatísticas ---------- */
async function getStreak(userId) {
  const { rows } = await pool.query(
    `WITH d AS (SELECT day FROM daily_activity WHERE user_id = $1 AND minutes > 0),
          g AS (SELECT day, day - (ROW_NUMBER() OVER (ORDER BY day))::int AS grp FROM d)
     SELECT COUNT(*)::int AS streak
       FROM g
      WHERE grp = (SELECT grp FROM g
                    WHERE day = (SELECT MAX(day) FROM d WHERE day >= CURRENT_DATE - 1))`,
    [userId]
  );
  return rows[0]?.streak ?? 0;
}

const getWeek = async (userId) =>
  (await pool.query(
    `SELECT s::date::text AS day, COALESCE(a.minutes, 0)::int AS minutes, (s::date = CURRENT_DATE) AS "isToday"
       FROM generate_series(date_trunc('week', CURRENT_DATE)::date,
                            date_trunc('week', CURRENT_DATE)::date + 6, '1 day') s
       LEFT JOIN daily_activity a ON a.day = s::date AND a.user_id = $1
      ORDER BY s`,
    [userId]
  )).rows;

async function getStats(userId) {
  const [user, streak, catalog, week, totals, correct] = await Promise.all([
    getUser(userId),
    getStreak(userId),
    getCatalog(userId),
    getWeek(userId),
    pool.query('SELECT COALESCE(SUM(minutes), 0)::int AS total FROM daily_activity WHERE user_id = $1', [userId]),
    pool.query('SELECT COUNT(*)::int AS n FROM challenge_attempts WHERE user_id = $1 AND correct', [userId]),
  ]);
  return {
    user, streak, catalog, week,
    totalMinutes: totals.rows[0].total,
    weekMinutes: week.reduce((s, d) => s + d.minutes, 0),
    todayMinutes: week.find((d) => d.isToday)?.minutes ?? 0,
    challengesCorrect: correct.rows[0].n,
    coursesDone: catalog.filter((c) => c.completed).length,
    doneIds: new Set(catalog.filter((c) => c.completed).map((c) => c.id)),
  };
}

/* ---------- Troféus (regra em texto: first_course | streak:N | course:ID | level:N | week_minutes:N | challenges:N) ---------- */
function ruleProgress(rule, s) { // [atual, meta]
  const [kind, raw] = String(rule ?? '').split(':');
  const n = Number(raw);
  switch (kind) {
    case 'first_course': return [s.coursesDone, 1];
    case 'streak': return [s.streak, n];
    case 'course': return [s.doneIds.has(n) ? 1 : 0, 1];
    case 'level': return [s.user.level, n];
    case 'week_minutes': return [s.weekMinutes, n];
    case 'challenges': return [s.challengesCorrect, n];
    default: return [0, 1];
  }
}

async function getAchievements(userId, stats) {
  const s = stats ?? (await getStats(userId));
  const { rows } = await pool.query(
    `SELECT a.id, a.name, a.description, a.icon, a.theme, a.rule, ua.earned_at AS "earnedAt"
       FROM achievements a
       LEFT JOIN user_achievements ua ON ua.achievement_id = a.id AND ua.user_id = $1
      ORDER BY a.sort`,
    [userId]
  );
  return rows.map((a) => {
    const [current, target] = ruleProgress(a.rule, s);
    return {
      id: a.id, name: a.name, description: a.description, icon: a.icon, theme: a.theme, rule: a.rule,
      earned: a.earnedAt != null, current, target,
    };
  });
}

// Descrição do próximo troféu, com progresso quando ele depende da sequência
function describeNext(a) {
  if (!a) return null;
  const isStreak = String(a.rule).startsWith('streak:');
  return {
    name: a.name,
    description: a.description,
    daysLeft: isStreak ? Math.max(a.target - a.current, 0) : null,
    streak: isStreak ? Math.min(a.current, a.target) : null,
    target: isStreak ? a.target : null,
    percent: isStreak ? Math.min(Math.round((a.current / a.target) * 100), 100) : null,
  };
}

// Entrega os troféus cujas regras foram cumpridas e devolve os nomes novos
async function awardAchievements(userId) {
  const won = (await getAchievements(userId)).filter((a) => !a.earned && a.current >= a.target);
  if (won.length) {
    await pool.query(
      'INSERT INTO user_achievements (user_id, achievement_id) SELECT $1, unnest($2::int[]) ON CONFLICT DO NOTHING',
      [userId, won.map((a) => a.id)]
    );
  }
  return won.map((a) => a.name);
}

// O que mudou depois de ganhar XP: nível novo, cursos liberados e troféus
async function buildReward(userId, before, xpBefore, xpAfter) {
  const after = await getCatalog(userId);
  const wasLocked = new Set(before.filter((c) => c.locked).map((c) => c.id));
  return {
    xpGained: xpAfter - xpBefore,
    level: levelOf(xpAfter),
    leveledUp: levelOf(xpAfter) > levelOf(xpBefore),
    unlocked: after.filter((c) => wasLocked.has(c.id) && !c.locked).map((c) => c.title),
    achievements: await awardAchievements(userId),
  };
}

/* ---------- Rotas ---------- */
app.get('/api/me', async (req, res, next) => {
  try {
    const user = await getUser(getUserId(req));
    // Token de um perfil que não existe mais (ex.: banco recriado): volta para o login
    if (!user) return res.status(401).json(SESSION_EXPIRED);
    res.json(user);
  } catch (err) { next(err); }
});

app.get('/api/dashboard', async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const [stats, challenge] = await Promise.all([
      getStats(userId),
      pool.query(
        `SELECT ch.id, ch.title, ch.description, ch.xp, ch.minutes, ch.sequence,
                EXISTS (SELECT 1 FROM challenge_attempts a
                         WHERE a.user_id = $1 AND a.challenge_id = ch.id
                           AND a.day >= date_trunc('week', CURRENT_DATE)::date AND a.correct) AS done
           FROM challenges ch ORDER BY ch.id LIMIT 1`,
        [userId]
      ),
    ]);
    if (!stats.user) return res.status(401).json(SESSION_EXPIRED);

    const trophies = await getAchievements(userId, stats);
    const inProgress = pickByTab(stats.catalog, 'in_progress');
    const featured = inProgress[0];

    res.json({
      user: stats.user,
      featured: featured && {
        id: featured.id, title: featured.title, minutes: featured.minutes,
        position: Math.min(featured.lessonsDone + 1, featured.totalLessons),
      },
      streak: {
        days: stats.streak,
        todayMinutes: stats.todayMinutes,
        goal: stats.user.dailyGoal,
        week: stats.week.map((d) => ({ day: d.day, done: d.minutes > 0 })),
      },
      courses: inProgress.slice(0, 6),
      challenge: challenge.rows[0] ?? null,
      trophies: {
        earned: trophies.filter((a) => a.earned).slice(0, 3),
        next: describeNext(trophies.find((a) => !a.earned)),
      },
    });
  } catch (err) { next(err); }
});

// Aba do painel (em andamento / recomendados / concluídos)
app.get('/api/courses', async (req, res, next) => {
  try {
    res.json(pickByTab(await getCatalog(getUserId(req)), req.query.tab).slice(0, 6));
  } catch (err) { next(err); }
});

// Todos os cursos, para Meus Cursos e Explorar
app.get('/api/catalog', async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const [courses, totals] = await Promise.all([
      getCatalog(userId),
      pool.query('SELECT COALESCE(SUM(minutes), 0)::int AS total FROM daily_activity WHERE user_id = $1', [userId]),
    ]);
    res.json({ courses, totalMinutes: totals.rows[0].total });
  } catch (err) { next(err); }
});

app.get('/api/achievements', async (req, res, next) => {
  try {
    const items = await getAchievements(getUserId(req));
    res.json({
      items: items.map(({ id, name, description, icon, theme, earned }) => ({ id, name, description, icon, theme, earned })),
      earnedCount: items.filter((a) => a.earned).length,
      total: items.length,
      next: describeNext(items.find((a) => !a.earned)),
    });
  } catch (err) { next(err); }
});

app.get('/api/progress', async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const s = await getStats(userId);
    if (!s.user) return res.status(401).json(SESSION_EXPIRED);

    const topics = new Map();
    for (const c of s.catalog) {
      const t = topics.get(c.topic) ?? { topic: c.topic, done: 0, total: 0, locked: true };
      t.done += c.lessonsDone;
      t.total += c.totalLessons;
      if (c.enrolled || !c.locked) t.locked = false;
      topics.set(c.topic, t);
    }

    const recent = await pool.query(
      `SELECT label, xp, (CURRENT_DATE - created_at::date)::int AS "daysAgo"
         FROM activity_log WHERE user_id = $1 ORDER BY created_at DESC LIMIT 5`,
      [userId]
    );

    const xpInLevel = s.user.xp % LEVEL_XP;
    res.json({
      xp: s.user.xp,
      level: s.user.level,
      title: s.user.title,
      levelSize: LEVEL_XP,
      xpInLevel,
      xpToNext: LEVEL_XP - xpInLevel,
      goal: s.user.dailyGoal,
      week: s.week,
      stats: {
        streak: s.streak,
        lessonsDone: s.catalog.reduce((n, c) => n + c.lessonsDone, 0),
        coursesStarted: s.catalog.filter((c) => c.enrolled).length,
        totalMinutes: s.totalMinutes,
        weekMinutes: s.weekMinutes,
      },
      skills: [...topics.values()].map((t) => ({
        topic: t.topic,
        progress: Math.round((t.done / t.total) * 100),
        locked: t.locked,
      })),
      recent: recent.rows,
    });
  } catch (err) { next(err); }
});

// Meu perfil: o que falta nas outras rotas (estrelas por curso, desafios acertados, desde quando joga)
app.get('/api/profile', async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const [user, stars, challenges] = await Promise.all([
      pool.query('SELECT created_at AS "memberSince" FROM users WHERE id = $1', [userId]),
      pool.query('SELECT course_id AS "courseId", SUM(stars)::int AS stars FROM lesson_progress WHERE user_id = $1 GROUP BY course_id', [userId]),
      pool.query('SELECT COUNT(DISTINCT (challenge_id, day))::int AS solved FROM challenge_attempts WHERE user_id = $1 AND correct', [userId]),
    ]);
    if (!user.rows[0]) return res.status(401).json(SESSION_EXPIRED);
    res.json({
      memberSince: user.rows[0].memberSince,
      challengesSolved: challenges.rows[0].solved,
      courseStars: Object.fromEntries(stars.rows.map((r) => [r.courseId, r.stars])),
    });
  } catch (err) { next(err); }
});

/* ---------- Página do curso (trilha) ---------- */
const MAX_LIVES = 3;
const livesOf = (mistakes) => Math.max(MAX_LIVES - mistakes * 0.5, 0);
const starsOf = (mistakes) => (mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1);

app.get('/api/courses/:id', async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const courseId = Number(req.params.id);
    const [catalog, stats] = await Promise.all([getCatalog(userId), getStats(userId)]);
    const course = catalog.find((c) => c.id === courseId);
    if (!course) return res.status(404).json({ error: 'Curso não encontrado' });

    const [info, lessons, stars, reward] = await Promise.all([
      pool.query('SELECT emoji, summary, description FROM courses WHERE id = $1', [courseId]),
      pool.query('SELECT position, title FROM lessons WHERE course_id = $1 ORDER BY position', [courseId]),
      pool.query('SELECT position, stars FROM lesson_progress WHERE user_id = $1 AND course_id = $2', [userId, courseId]),
      pool.query(`SELECT name, icon, theme FROM achievements WHERE rule = $1`, [`course:${courseId}`]),
    ]);
    const starsBy = Object.fromEntries(stars.rows.map((r) => [r.position, r.stars]));
    const done = course.lessonsDone;

    const trail = lessons.rows.map((l) => ({
      position: l.position,
      title: l.title,
      state: course.locked ? 'locked' : l.position <= done ? 'done' : l.position === done + 1 ? 'current' : 'locked',
      stars: starsBy[l.position] ?? 0,
    }));
    const user = stats.user;
    const xpInLevel = user.xp % LEVEL_XP;

    res.json({
      course: { ...course, ...info.rows[0] },
      lessons: trail,
      starsEarned: trail.reduce((n, l) => n + l.stars, 0),
      starsTotal: trail.length * 3,
      nextPosition: course.completed ? null : done + 1,
      xpToChest: Math.max(course.totalLessons - done, 0) * XP_PER_LESSON,
      reward: reward.rows[0] ?? null,
      placar: { level: user.level, title: user.title, xp: user.xp, xpInLevel, levelSize: LEVEL_XP, streak: stats.streak },
      lockedRequirements: course.locked ? course.lockReason : null,
    });
  } catch (err) { next(err); }
});

/* ---------- Lição: abrir, responder, concluir ---------- */
async function loadLesson(userId, courseId, position) {
  const catalog = await getCatalog(userId);
  const course = catalog.find((c) => c.id === courseId);
  if (!course) return { status: 404, error: 'Curso não encontrado' };
  if (course.locked) return { status: 403, error: `Esse curso ainda está bloqueado. ${course.lockReason}.` };
  if (position < 1 || position > course.totalLessons) return { status: 404, error: 'Lição não encontrada' };
  if (position > course.lessonsDone + 1) return { status: 403, error: 'Termine a lição anterior primeiro.' };
  const lesson = (await pool.query(
    `SELECT position, title, intro, code, prompt, options, correct, explanations FROM lessons WHERE course_id = $1 AND position = $2`,
    [courseId, position]
  )).rows[0];
  return { catalog, course, lesson };
}

app.get('/api/courses/:id/lessons/:pos', async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const courseId = Number(req.params.id);
    const position = Number(req.params.pos);
    const r = await loadLesson(userId, courseId, position);
    if (r.error) return res.status(r.status).json({ error: r.error });

    await pool.query('INSERT INTO enrollments (user_id, course_id) VALUES ($1, $2) ON CONFLICT DO NOTHING', [userId, courseId]);
    await pool.query('UPDATE enrollments SET last_accessed_at = now() WHERE user_id = $1 AND course_id = $2', [userId, courseId]);
    // Abrir a lição começa uma tentativa nova (vidas cheias), a não ser que ela já esteja em andamento
    const lp = (await pool.query(
      `INSERT INTO lesson_progress (user_id, course_id, position, active, mistakes) VALUES ($1, $2, $3, true, 0)
       ON CONFLICT (user_id, course_id, position) DO UPDATE
         SET mistakes = CASE WHEN lesson_progress.active THEN lesson_progress.mistakes ELSE 0 END,
             active = true, updated_at = now()
       RETURNING mistakes`,
      [userId, courseId, position]
    )).rows[0];

    const stats = await getStats(userId);
    const { lesson, course } = r;
    res.json({
      course: { id: course.id, title: course.title, emoji: (await pool.query('SELECT emoji FROM courses WHERE id = $1', [courseId])).rows[0].emoji, minutes: course.minutes, totalLessons: course.totalLessons },
      lesson: { position: lesson.position, title: lesson.title, intro: lesson.intro, code: lesson.code, prompt: lesson.prompt, options: lesson.options },
      replay: position <= course.lessonsDone,
      mistakes: lp.mistakes,
      lives: livesOf(lp.mistakes),
      maxLives: MAX_LIVES,
      streak: stats.streak,
      xp: stats.user.xp,
      xpPerLesson: XP_PER_LESSON,
      missions: [
        { id: 'first', label: 'Acertar de primeira', xp: 0 },
        { id: 'lives', label: 'Terminar com vidas sobrando', xp: 0 },
        { id: 'finish', label: 'Concluir a lição', xp: XP_PER_LESSON },
      ],
      aiEnabled: aiEnabled(),
    });
  } catch (err) { next(err); }
});

app.post('/api/courses/:id/lessons/:pos/answer', async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const courseId = Number(req.params.id);
    const position = Number(req.params.pos);
    const choice = Number(req.body?.answer);
    if (!Number.isInteger(choice) || choice < 0 || choice > 2) return res.status(400).json({ error: 'Escolha uma alternativa.' });

    const r = await loadLesson(userId, courseId, position);
    if (r.error) return res.status(r.status).json({ error: r.error });
    const { lesson, course, catalog } = r;
    const correct = choice === lesson.correct;

    const lp = (await pool.query(
      `INSERT INTO lesson_progress (user_id, course_id, position, active) VALUES ($1, $2, $3, true)
       ON CONFLICT (user_id, course_id, position) DO UPDATE SET active = true RETURNING mistakes, stars`,
      [userId, courseId, position]
    )).rows[0];

    const fallback = lesson.explanations?.[choice] ?? (correct ? 'Isso mesmo!' : 'Quase! Tente de novo.');

    if (!correct) {
      const mistakes = lp.mistakes + 1;
      const outOfLives = livesOf(mistakes) <= 0;
      await pool.query(
        `UPDATE lesson_progress SET mistakes = $4, active = $5, updated_at = now()
          WHERE user_id = $1 AND course_id = $2 AND position = $3`,
        [userId, courseId, position, outOfLives ? 0 : mistakes, !outOfLives]
      );
      const text = outOfLives ? null : await feedbackFor(lesson, choice, mistakes);
      return res.json({
        correct: false,
        lives: outOfLives ? 0 : livesOf(mistakes),
        outOfLives,
        feedback: text ?? fallback,
      });
    }

    // Acertou: conclui a lição
    const mistakes = lp.mistakes;
    const stars = starsOf(mistakes);
    const firstTime = position === course.lessonsDone + 1;
    const xpBefore = (await pool.query('SELECT xp FROM users WHERE id = $1', [userId])).rows[0].xp;
    let xpAfter = xpBefore;

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(
        `UPDATE lesson_progress SET stars = GREATEST(stars, $4), mistakes = 0, active = false, updated_at = now()
          WHERE user_id = $1 AND course_id = $2 AND position = $3`,
        [userId, courseId, position, stars]
      );
      if (firstTime) {
        await client.query(
          `UPDATE enrollments SET lessons_done = lessons_done + 1, last_accessed_at = now() WHERE user_id = $1 AND course_id = $2`,
          [userId, courseId]
        );
        await client.query('INSERT INTO activity_log (user_id, label, xp) VALUES ($1, $2, $3)', [userId, lesson.title, XP_PER_LESSON]);
        xpAfter = (await client.query('UPDATE users SET xp = xp + $2 WHERE id = $1 RETURNING xp', [userId, XP_PER_LESSON])).rows[0].xp;
      }
      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }

    const reward = await buildReward(userId, catalog, xpBefore, xpAfter);
    const doneNow = firstTime ? course.lessonsDone + 1 : course.lessonsDone;
    const nextTitle = position < course.totalLessons
      ? (await pool.query('SELECT title FROM lessons WHERE course_id = $1 AND position = $2', [courseId, position + 1])).rows[0]?.title
      : null;
    const [feedback, summary] = await Promise.all([feedbackFor(lesson, choice, mistakes), summaryFor(lesson, mistakes, nextTitle)]);
    const streak = await getStreak(userId);

    res.json({
      correct: true,
      feedback: feedback ?? fallback,
      summary: summary ?? defaultSummary(mistakes, nextTitle),
      stars,
      mistakes,
      lives: livesOf(mistakes),
      minutes: (await getStats(userId)).todayMinutes, // tempo real de hoje (vem do relógio da plataforma)
      dailyGoal: (await getUser(userId)).dailyGoal,
      streak,
      ...reward,
      xpInLevel: xpAfter % LEVEL_XP,
      levelSize: LEVEL_XP,
      replay: !firstTime,
      lessonsDone: doneNow,
      totalLessons: course.totalLessons,
      completedCourse: doneNow >= course.totalLessons,
      nextPosition: position < course.totalLessons ? position + 1 : null,
      nextTitle,
    });
  } catch (err) { next(err); }
});


// Pedidos de ajuda ao Codiguin IA (com limite por usuário para não gastar a chave à toa)
const askLog = new Map();
app.post('/api/courses/:id/lessons/:pos/ask', async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const mode = req.body?.mode === 'explain' ? 'explain' : 'hint';
    const now = Date.now();
    const recent = (askLog.get(userId) ?? []).filter((t) => now - t < 60_000);
    if (recent.length >= 10) return res.status(429).json({ error: 'Calma! Espere um minutinho para pedir mais ajuda.' });
    askLog.set(userId, [...recent, now]);

    const r = await loadLesson(userId, Number(req.params.id), Number(req.params.pos));
    if (r.error) return res.status(r.status).json({ error: r.error });
    const lp = (await pool.query('SELECT mistakes FROM lesson_progress WHERE user_id = $1 AND course_id = $2 AND position = $3',
      [userId, Number(req.params.id), Number(req.params.pos)])).rows[0];
    const text = await helpFor(r.lesson, mode, lp?.mistakes ?? 0);
    res.json({
      text: text ?? (mode === 'hint'
        ? 'Dica: releia a explicação e compare cada alternativa com o código, uma de cada vez.'
        : r.lesson.intro),
      ai: Boolean(text),
    });
  } catch (err) { next(err); }
});

/* ---------- Chat com o Codiguin (resposta em tempo real, SSE) ---------- */
const chatLog = new Map();
const looksPersonal = (t) => /\b\d{4,5}[-\s]?\d{4}\b|\S+@\S+\.\S+|\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/.test(t);

/* ---------- Tempo real na plataforma ----------
   O site avisa a cada ~15 s que a criança está ativa (aba aberta e mexendo na tela).
   O servidor limita o que cada aviso pode somar, então não dá para "inflar" o tempo. */
const pingLog = new Map();
app.post('/api/activity/ping', async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const now = Date.now();
    const last = pingLog.get(userId);
    const asked = Math.round(Number(req.body?.seconds) || 0);
    if (asked < 1) return res.status(400).json({ error: 'Tempo inválido.' });
    // soma no máximo 20 s por aviso e nunca mais do que o relógio do servidor permite
    const credit = Math.min(asked, 20, last ? Math.max(Math.floor((now - last) / 1000), 0) : 15);
    pingLog.set(userId, now);
    if (credit < 1) return res.json({ added: 0 });
    // dias antigos que só tinham "minutes" começam de minutes * 60
    await pool.query(
      `INSERT INTO daily_activity (user_id, day, seconds, minutes)
            VALUES ($1, CURRENT_DATE, $2, ROUND($2 / 60.0))
       ON CONFLICT (user_id, day) DO UPDATE
          SET seconds = CASE WHEN daily_activity.seconds = 0 THEN daily_activity.minutes * 60 ELSE daily_activity.seconds END + $2,
              minutes = ROUND((CASE WHEN daily_activity.seconds = 0 THEN daily_activity.minutes * 60 ELSE daily_activity.seconds END + $2) / 60.0)`,
      [userId, credit]
    );
    res.json({ added: credit });
  } catch (err) { next(err); }
});

app.get('/api/chat/status', (req, res) => res.json({ enabled: aiEnabled() }));

app.post('/api/chat', async (req, res, next) => {
  try {
    const userId = getUserId(req);
    if (!aiEnabled()) return res.status(503).json({ error: 'O Codiguin IA ainda não foi ligado neste servidor.' });

    const now = Date.now();
    const recent = (chatLog.get(userId) ?? []).filter((t) => now - t < 60_000);
    if (recent.length >= 15) return res.status(429).json({ error: 'Calma! Espere um minutinho para continuar a conversa.' });
    chatLog.set(userId, [...recent, now]);

    const history = (Array.isArray(req.body?.messages) ? req.body.messages : [])
      .filter((m) => (m?.role === 'user' || m?.role === 'assistant') && typeof m.content === 'string')
      .slice(-10)
      .map((m) => ({ role: m.role, content: m.content.slice(0, 500) }));
    const last = history.at(-1);
    if (!last || last.role !== 'user' || !last.content.trim()) return res.status(400).json({ error: 'Escreva uma mensagem.' });

    let system = AI_SYSTEM;
    let lesson = null;
    const { courseId, position } = req.body?.lesson ?? {};
    if (courseId && position) {
      const r = await loadLesson(userId, Number(courseId), Number(position));
      if (!r.error) { lesson = r.lesson; system += `\n\n${lessonContextForChat(r.lesson)}`; }
    }
    // O desafio da semana também fica fora do alcance do chat
    const challenge = (await pool.query('SELECT title, description, sequence, answer FROM challenges ORDER BY id LIMIT 1')).rows[0];
    if (challenge) system += `\n\nDesafio da semana (NUNCA resolva, nem diga o próximo número): ${challenge.title} ${challenge.description} Sequência: ${challenge.sequence.join(', ')}, ?`;

    res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache, no-transform', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
    const send = (obj) => res.write(`data: ${JSON.stringify(obj)}\n\n`);

    if (looksPersonal(last.content)) {
      send({ delta: 'Opa! Parece que tem um telefone, e-mail ou documento nessa mensagem. **Não compartilhe dados pessoais** por aqui, combinado? Me conta de novo só a sua dúvida de código.' });
    } else if (asksForAnswer(last.content)) {
      send({ delta: REFUSAL });
    } else {
      const ac = new AbortController();
      res.on('close', () => ac.abort());
      const guard = streamGuard({ lesson, challenge, send: (d) => send({ delta: d }), onBlock: () => ac.abort() });
      const ok = await chatStream(history, { system, signal: ac.signal, onDelta: guard.push });
      guard.end();
      if (!ok && !ac.signal.aborted) send({ error: 'O Codiguin está dormindo agora. Tente de novo daqui a pouco!' });
    }
    res.write('data: [DONE]\n\n');
    res.end();
  } catch (err) {
    if (res.headersSent) { res.end(); return; }
    next(err);
  }
});

function defaultSummary(mistakes, nextTitle) {
  const start = mistakes === 0
    ? 'Você acertou de primeira e mostrou que entendeu a ideia **direitinho**.'
    : 'Você errou, **tentou de novo** e se corrigiu. É assim que a gente aprende código.';
  return `${start} ${nextTitle ? `Próximo passo: ${nextTitle}.` : 'Você terminou o curso inteiro!'}`;
}

/* ---------- Loja: avatares e troféus de enfeite (gastar XP não tira nível) ---------- */
async function shopItems(userId) {
  const user = await getUser(userId);
  const { rows } = await pool.query(
    `SELECT s.id, s.slug, s.kind, s.name, s.description, s.price, s.featured,
            (s.price = 0 OR ui.user_id IS NOT NULL) AS owned
       FROM shop_items s LEFT JOIN user_items ui ON ui.item_id = s.id AND ui.user_id = $1
      ORDER BY s.kind, s.sort`, [userId]);
  return {
    balance: user.balance, level: user.level,
    items: rows.map((i) => ({ ...i, equipped: i.kind === 'avatar' && user.avatar === i.slug })),
  };
}

app.get('/api/shop', async (req, res, next) => {
  try { res.json(await shopItems(getUserId(req))); } catch (err) { next(err); }
});

app.post('/api/shop/:id/buy', async (req, res, next) => {
  const client = await pool.connect();
  try {
    const userId = getUserId(req);
    await client.query('BEGIN');
    const item = (await client.query('SELECT id, name, price FROM shop_items WHERE id = $1', [Number(req.params.id)])).rows[0];
    if (!item) { await client.query('ROLLBACK'); return res.status(404).json({ error: 'Item não encontrado' }); }
    const had = await client.query('SELECT 1 FROM user_items WHERE user_id = $1 AND item_id = $2', [userId, item.id]);
    if (had.rowCount || item.price === 0) { await client.query('ROLLBACK'); return res.status(409).json({ error: 'Você já tem esse item.' }); }
    // Só gasta se o saldo der: a conta é feita dentro do próprio UPDATE
    const paid = await client.query(
      'UPDATE users SET xp_spent = xp_spent + $2 WHERE id = $1 AND xp - xp_spent >= $2 RETURNING xp - xp_spent AS balance', [userId, item.price]);
    if (!paid.rowCount) { await client.query('ROLLBACK'); return res.status(402).json({ error: 'Faltam XP para comprar esse item.' }); }
    await client.query('INSERT INTO user_items (user_id, item_id) VALUES ($1, $2)', [userId, item.id]);
    await client.query('COMMIT');
    res.json({ ok: true, item: item.name, balance: paid.rows[0].balance });
  } catch (err) { await client.query('ROLLBACK').catch(() => {}); next(err); }
  finally { client.release(); }
});

app.post('/api/shop/:id/equip', async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const item = (await pool.query(
      `SELECT s.slug, s.kind, (s.price = 0 OR ui.user_id IS NOT NULL) AS owned
         FROM shop_items s LEFT JOIN user_items ui ON ui.item_id = s.id AND ui.user_id = $2 WHERE s.id = $1`,
      [Number(req.params.id), userId])).rows[0];
    if (!item) return res.status(404).json({ error: 'Item não encontrado' });
    if (item.kind !== 'avatar') return res.status(400).json({ error: 'Só avatares podem ser equipados.' });
    if (!item.owned) return res.status(403).json({ error: 'Compre o item antes de equipar.' });
    await pool.query('UPDATE users SET avatar = $2 WHERE id = $1', [userId, item.slug]);
    res.json({ ok: true });
  } catch (err) { next(err); }
});

/* ---------- Notificações (montadas a partir do que já existe no banco) ---------- */
app.get('/api/notifications', async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const stats = await getStats(userId);
    const [readRow, weekly, trophies, unlockedCourses] = await Promise.all([
      pool.query('SELECT notifications_read_at AS "readAt" FROM users WHERE id = $1', [userId]),
      pool.query(
        `SELECT ch.title, date_trunc('week', CURRENT_DATE)::timestamptz AS "at",
                EXISTS (SELECT 1 FROM challenge_attempts a WHERE a.user_id = $1 AND a.challenge_id = ch.id
                         AND a.day >= date_trunc('week', CURRENT_DATE)::date AND a.correct) AS done
           FROM challenges ch ORDER BY ch.id LIMIT 1`, [userId]),
      pool.query(
        `SELECT a.name, ua.earned_at AS "at" FROM user_achievements ua JOIN achievements a ON a.id = ua.achievement_id
          WHERE ua.user_id = $1 ORDER BY ua.earned_at DESC LIMIT 1`, [userId]),
      Promise.resolve(stats.catalog.filter((c) => !c.enrolled && !c.locked && c.difficulty !== 'facil')),
    ]);
    const readAt = readRow.rows[0]?.readAt ? new Date(readRow.rows[0].readAt) : null;
    const items = [];
    if (stats.streak >= 2) {
      items.push({ id: 'streak', icon: 'flame', tone: 'orange', title: `Sequência de ${stats.streak} dias!`,
        text: 'Mais um dia de código no mapa. Continue assim!', at: new Date().toISOString() });
    }
    const w = weekly.rows[0];
    if (w && !w.done) {
      items.push({ id: 'weekly', icon: 'target', tone: 'purple', title: 'Desafio da semana no ar',
        text: `${w.title} Vale XP extra, bora?`, at: w.at });
    }
    if (trophies.rows[0]) {
      items.push({ id: 'trophy', icon: 'trophy', tone: 'green', title: 'Troféu novo no mural',
        text: `Você conquistou "${trophies.rows[0].name}".`, at: trophies.rows[0].at });
    }
    if (unlockedCourses.length) {
      const label = unlockedCourses[0].difficulty === 'medio' ? 'médios' : 'difíceis';
      items.push({ id: 'unlocked', icon: 'unlock', tone: 'blue', title: `Cursos ${label} liberados`,
        text: `${unlockedCourses[0].title} já está esperando por você em Explorar.`, at: new Date(Date.now() - 864e5).toISOString() });
    }
    const out = items.map((n) => ({ ...n, unread: !readAt || new Date(n.at) > readAt }));
    res.json({ items: out, unread: out.filter((n) => n.unread).length });
  } catch (err) { next(err); }
});

app.post('/api/notifications/read', async (req, res, next) => {
  try {
    await pool.query('UPDATE users SET notifications_read_at = now() WHERE id = $1', [getUserId(req)]);
    res.json({ ok: true });
  } catch (err) { next(err); }
});

/* ---------- Desafio da semana ---------- */
app.post('/api/challenges/:id/answer', async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const ch = (await pool.query('SELECT title, answer, xp FROM challenges WHERE id = $1', [req.params.id])).rows[0];
    if (!ch) return res.status(404).json({ error: 'Desafio não encontrado' });

    const correct = Number(req.body.answer) === ch.answer;
    // Desafio semanal: se já foi resolvido nesta semana, não paga XP de novo
    const already = await pool.query(
      `SELECT 1 FROM challenge_attempts WHERE user_id = $1 AND challenge_id = $2
          AND day >= date_trunc('week', CURRENT_DATE)::date AND correct`, [userId, req.params.id]);
    if (already.rowCount) return res.json({ correct, xpGained: 0, leveledUp: false, unlocked: [], achievements: [] });
    const ins = await pool.query(
      `INSERT INTO challenge_attempts (user_id, challenge_id, correct) VALUES ($1, $2, $3)
       ON CONFLICT (user_id, challenge_id, day) DO UPDATE SET correct = EXCLUDED.correct
         WHERE challenge_attempts.correct = false
       RETURNING correct`,
      [userId, req.params.id, correct]
    );
    if (!(correct && ins.rowCount)) return res.json({ correct, xpGained: 0, leveledUp: false, unlocked: [], achievements: [] });

    const before = await getCatalog(userId);
    const xpBefore = (await pool.query('SELECT xp FROM users WHERE id = $1', [userId])).rows[0].xp;
    const xpAfter = (await pool.query('UPDATE users SET xp = xp + $2 WHERE id = $1 RETURNING xp', [userId, ch.xp])).rows[0].xp;
    await pool.query('INSERT INTO activity_log (user_id, label, xp) VALUES ($1, $2, $3)', [userId, `Desafio da semana: ${ch.title}`, ch.xp]);
    res.json({ correct, ...(await buildReward(userId, before, xpBefore, xpAfter)) });
  } catch (err) { next(err); }
});

/* ---------- Serve o site compilado (frontend/dist) ---------- */
const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../frontend/dist');
app.use(express.static(dist));
app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')));

// Explica os problemas de banco mais comuns (aparece nos logs do Vercel e na resposta)
function dbProblem(err) {
  if (err.code === '42P01') return `Falta uma tabela no banco (${err.message}). Rode os arquivos SQL na Neon.`;
  if (err.code === '42703') return `Falta uma coluna no banco (${err.message}). Rode os update_v*.sql na Neon.`;
  if (['ECONNREFUSED', 'ENOTFOUND', 'ETIMEDOUT', '28P01', '3D000'].includes(err.code))
    return `Não consegui conectar ao banco (${err.code}). Confira a variável DATABASE_URL.`;
  return null;
}

app.use((err, req, res, _next) => {
  const hint = dbProblem(err);
  console.error(`[erro] ${req.method} ${req.path}:`, hint ?? '', err);
  res.status(500).json({ error: hint ?? 'Erro interno do servidor' });
});

// No Vercel o app vira uma função (api/index.js); no computador ele abre a porta normalmente
export default app;

if (!process.env.VERCEL) {
  const port = process.env.PORT ?? 3333;
  app.listen(port, () => {
    console.log(`API rodando em http://localhost:${port}`);
    const ai = aiInfo();
    console.log(ai ? `[IA] ligada: ${ai.provider} / ${ai.model}` : '[IA] desligada (sem AI_PROVIDER no .env)');
  });
}
