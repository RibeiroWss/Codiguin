-- Limite de tentativas de login guardado no banco (necessário no Vercel).
-- Rode no pgAdmin (Query Tool) se você já tem o banco criado. Pode rodar mais de uma vez.
CREATE TABLE IF NOT EXISTS login_attempts (
  key   TEXT PRIMARY KEY,               -- ip|apelido
  count INT  NOT NULL DEFAULT 0,
  until TIMESTAMPTZ NOT NULL
);
