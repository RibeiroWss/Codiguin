-- Rode no pgAdmin (Query Tool) se você já tem o banco criado. Pode rodar mais de uma vez.
ALTER TABLE users ADD COLUMN IF NOT EXISTS xp_spent INT NOT NULL DEFAULT 0;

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

INSERT INTO shop_items (slug, kind, name, description, price, sort, featured) VALUES
  ('codiguin', 'avatar', 'Codiguin clássico', 'O robozinho que começou tudo.', 0, 1, false),
  ('gato-binario', 'avatar', 'Gatinho Binário', 'Fofo e cheio de zeros e uns.', 450, 2, false),
  ('robo-astro', 'avatar', 'Robô Astronauta', 'Pronto para codar fora da Terra.', 300, 3, true),
  ('dino-dev', 'avatar', 'Dino Dev', 'Um dinossauro de óculos que ama bugs.', 600, 4, false),
  ('coruja', 'avatar', 'Coruja Código', 'Fica acordada até o programa rodar.', 800, 5, false),
  ('ninja-bug', 'avatar', 'Ninja do Bug', 'Silencioso e rápido para caçar erros.', 1200, 6, false),
  ('raposa-pixel', 'avatar', 'Raposa Pixel', 'Esperta, rápida e toda quadradinha.', 1500, 7, false),
  ('estrela', 'trophy', 'Estrela Dourada', 'Brilha no seu mural de troféus.', 250, 1, false),
  ('foguete', 'trophy', 'Foguete do Código', 'Para quem não para de subir.', 400, 2, false),
  ('coroa', 'trophy', 'Coroa do Loop', 'Rei ou rainha de repetir sem cansar.', 500, 3, false),
  ('medalha', 'trophy', 'Medalha Mil Linhas', 'Para quem já escreveu um montão.', 700, 4, false),
  ('arco', 'trophy', 'Arco-íris Colorido', 'Deixa o mural mais alegre.', 900, 5, false),
  ('cristal', 'trophy', 'Cristal Binário', 'Raro, brilhante e cheio de 0 e 1.', 1300, 6, false),
  ('raio', 'trophy', 'Super Raio', 'O troféu mais veloz da loja.', 2000, 7, false)
ON CONFLICT (slug) DO NOTHING;
