DROP TABLE IF EXISTS login_attempts, user_items, shop_items, lesson_progress, activity_log, challenge_attempts, user_achievements, achievements, challenges, daily_activity,
  enrollments, lessons, difficulty_rules, courses, users CASCADE;

-- Nível = 1 + xp / 150 (calculado no backend, não fica salvo)
CREATE TABLE users (
  id             SERIAL PRIMARY KEY,
  name           TEXT NOT NULL,
  xp             INT  NOT NULL DEFAULT 0,
  daily_goal_min INT  NOT NULL DEFAULT 30,
  avatar         TEXT NOT NULL DEFAULT 'codiguin',
  is_guest       BOOLEAN NOT NULL DEFAULT false,
  password_hash  TEXT,
  notifications_read_at TIMESTAMPTZ,
  xp_spent       INT  NOT NULL DEFAULT 0, -- XP gasto na loja (o nível usa o XP total, o saldo é xp - xp_spent)
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE courses (
  id          SERIAL PRIMARY KEY,
  topic       TEXT NOT NULL,                       -- Algoritmos, Variáveis, Condições...
  difficulty  TEXT NOT NULL CHECK (difficulty IN ('facil','medio','dificil')),
  theme       TEXT NOT NULL CHECK (theme IN ('purple','green','indigo')),
  banner_text TEXT NOT NULL,
  title       TEXT NOT NULL,
  minutes     INT  NOT NULL,                       -- duração de cada lição
  emoji       TEXT NOT NULL DEFAULT '📘',
  summary     TEXT NOT NULL DEFAULT '',            -- frase curta nos cartões
  description TEXT NOT NULL DEFAULT ''             -- frase da página do curso
);

CREATE TABLE lessons (
  course_id INT REFERENCES courses(id) ON DELETE CASCADE,
  position  INT NOT NULL,
  title     TEXT NOT NULL,
  intro        TEXT,                              -- explicação (aceita **negrito**)
  code         TEXT,                              -- exemplo de código (opcional)
  prompt       TEXT,                              -- pergunta da lição
  options      TEXT[],                            -- 3 alternativas
  correct      INT,                               -- índice da certa (0, 1 ou 2)
  explanations TEXT[],                            -- texto do Codiguin para cada alternativa
  PRIMARY KEY (course_id, position)
);

-- Regras para liberar cada dificuldade
CREATE TABLE difficulty_rules (
  difficulty          TEXT PRIMARY KEY CHECK (difficulty IN ('facil','medio','dificil')),
  min_level           INT  NOT NULL,
  required_done       INT  NOT NULL DEFAULT 0,     -- quantos cursos concluir...
  required_difficulty TEXT                         -- ...desta dificuldade
);

-- Estar matriculado = curso liberado
CREATE TABLE enrollments (
  user_id          INT REFERENCES users(id) ON DELETE CASCADE,
  course_id        INT REFERENCES courses(id) ON DELETE CASCADE,
  lessons_done     INT NOT NULL DEFAULT 0,
  last_accessed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, course_id)
);

CREATE TABLE daily_activity (
  user_id INT REFERENCES users(id) ON DELETE CASCADE,
  day     DATE NOT NULL,
  minutes INT  NOT NULL DEFAULT 0,               -- arredondado a partir de seconds
  seconds INT  NOT NULL DEFAULT 0,               -- tempo real ativo na plataforma
  PRIMARY KEY (user_id, day)
);

CREATE TABLE challenges (
  id          SERIAL PRIMARY KEY,
  title       TEXT NOT NULL,
  description TEXT NOT NULL,
  xp          INT  NOT NULL,
  minutes     INT  NOT NULL,
  sequence    INT[] NOT NULL,
  answer      INT  NOT NULL
);

CREATE TABLE challenge_attempts (
  user_id      INT REFERENCES users(id) ON DELETE CASCADE,
  challenge_id INT REFERENCES challenges(id) ON DELETE CASCADE,
  day          DATE NOT NULL DEFAULT CURRENT_DATE,
  correct      BOOLEAN NOT NULL,
  PRIMARY KEY (user_id, challenge_id, day)
);

-- Histórico de missões (alimenta "Últimas missões" em Meu progresso)
CREATE TABLE activity_log (
  id         SERIAL PRIMARY KEY,
  user_id    INT REFERENCES users(id) ON DELETE CASCADE,
  label      TEXT NOT NULL,
  xp         INT  NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE achievements (
  id            SERIAL PRIMARY KEY,
  name          TEXT NOT NULL,
  description   TEXT NOT NULL,
  icon          TEXT NOT NULL,                     -- code | flame | bug | lock
  theme         TEXT NOT NULL,                     -- purple | orange | green | gray
  target_streak INT,
  rule          TEXT,                              -- ex.: streak:7, course:4, level:10
  sort          INT NOT NULL DEFAULT 0
);

CREATE TABLE user_achievements (
  user_id        INT REFERENCES users(id) ON DELETE CASCADE,
  achievement_id INT REFERENCES achievements(id) ON DELETE CASCADE,
  earned_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, achievement_id)
);

-- Uma linha por lição jogada: estrelas (melhor resultado), erros da tentativa atual e se ela está em andamento
CREATE TABLE lesson_progress (
  user_id    INT REFERENCES users(id) ON DELETE CASCADE,
  course_id  INT,
  position   INT,
  stars      INT     NOT NULL DEFAULT 0,
  mistakes   INT     NOT NULL DEFAULT 0,
  active     BOOLEAN NOT NULL DEFAULT false,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, course_id, position),
  FOREIGN KEY (course_id, position) REFERENCES lessons(course_id, position) ON DELETE CASCADE
);

-- Loja: avatares e troféus de enfeite, comprados com XP
CREATE TABLE IF NOT EXISTS shop_items (
  id          SERIAL PRIMARY KEY,
  slug        TEXT NOT NULL UNIQUE,
  kind        TEXT NOT NULL CHECK (kind IN ('avatar', 'trophy')),
  name        TEXT NOT NULL,
  description TEXT NOT NULL,
  price       INT  NOT NULL CHECK (price >= 0),
  sort        INT  NOT NULL DEFAULT 0,
  featured    BOOLEAN NOT NULL DEFAULT false
);

CREATE TABLE IF NOT EXISTS user_items (
  user_id      INT REFERENCES users(id) ON DELETE CASCADE,
  item_id      INT REFERENCES shop_items(id) ON DELETE CASCADE,
  purchased_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, item_id)
);

-- Limite de tentativas de login (ip|apelido), para funcionar com várias instâncias no Vercel
CREATE TABLE IF NOT EXISTS login_attempts (
  key   TEXT PRIMARY KEY,
  count INT  NOT NULL DEFAULT 0,
  until TIMESTAMPTZ NOT NULL
);
