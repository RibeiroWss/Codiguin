-- Tempo real na plataforma (antes era a duração estimada de cada lição).
-- Pode ser executado mais de uma vez.
ALTER TABLE daily_activity ADD COLUMN IF NOT EXISTS seconds INT NOT NULL DEFAULT 0;
UPDATE daily_activity SET seconds = minutes * 60 WHERE seconds = 0 AND minutes > 0;
