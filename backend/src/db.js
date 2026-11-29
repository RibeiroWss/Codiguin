import 'dotenv/config';
import pg from 'pg';

// Local: Postgres do computador. Vercel: banco da Neon (precisa de SSL).
const url = new URL(process.env.DATABASE_URL ?? 'postgresql://postgres:postgres@localhost:5432/codiguin');
const local = ['localhost', '127.0.0.1'].includes(url.hostname);
url.searchParams.delete('sslmode');          // o SSL é ligado abaixo
url.searchParams.delete('channel_binding');  // a Neon coloca isso no link; o pg não precisa

export const pool = new pg.Pool({
  connectionString: url.toString(),
  ssl: local ? false : { rejectUnauthorized: true },
  // No Vercel cada função abre poucas conexões (use o link "pooled" da Neon)
  max: process.env.VERCEL ? 3 : 10,
  idleTimeoutMillis: 10_000,
});
