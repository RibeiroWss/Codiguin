-- Deixa o perfil "walisson" completo, para demonstração do TCC.
-- Rode no SQL Editor da Neon (ou no pgAdmin). Pode rodar mais de uma vez.
-- Só mexe no usuário com apelido "walisson" (maiúsculas não importam). Se ele não existir, só avisa.
--
-- O que ele ganha:
--   * todos os cursos concluídos, com 3 estrelas em todas as lições
--   * pelo menos 3.000 XP (nível 21, "Lenda do Codiguin")
--   * todos os itens da loja, de presente (o saldo de XP para gastar continua cheio)
--   * todos os troféus
--   * 14 dias seguidos de atividade (40 min por dia) e 5 desafios da semana acertados
--   * atividade recente preenchida
DO $$
DECLARE
  uid INT;
BEGIN
  SELECT id INTO uid FROM users WHERE lower(name) = 'walisson' AND NOT is_guest;
  IF uid IS NULL THEN
    RAISE NOTICE 'Usuário "walisson" não encontrado. Cadastre esse apelido no site e rode o script de novo.';
    RETURN;
  END IF;

  -- XP: nunca diminui
  UPDATE users SET xp = GREATEST(xp, 3000) WHERE id = uid;

  -- Todos os cursos concluídos
  INSERT INTO enrollments (user_id, course_id, lessons_done, last_accessed_at)
  SELECT uid, c.id, (SELECT COUNT(*) FROM lessons l WHERE l.course_id = c.id), now() - (c.id || ' hours')::interval
    FROM courses c
  ON CONFLICT (user_id, course_id) DO UPDATE SET lessons_done = EXCLUDED.lessons_done;

  -- 3 estrelas em todas as lições
  INSERT INTO lesson_progress (user_id, course_id, position, stars, mistakes, active)
  SELECT uid, l.course_id, l.position, 3, 0, false FROM lessons l
  ON CONFLICT (user_id, course_id, position) DO UPDATE SET stars = 3, mistakes = 0, active = false, updated_at = now();

  -- 14 dias seguidos de estudo, até hoje
  INSERT INTO daily_activity (user_id, day, minutes, seconds)
  SELECT uid, CURRENT_DATE - g, 40, 2400 FROM generate_series(0, 13) g
  ON CONFLICT (user_id, day) DO UPDATE
    SET minutes = GREATEST(daily_activity.minutes, 40), seconds = GREATEST(daily_activity.seconds, 2400);

  -- Desafio da semana acertado nas últimas 5 semanas
  INSERT INTO challenge_attempts (user_id, challenge_id, day, correct)
  SELECT uid, ch.id, CURRENT_DATE - 7 * g, true
    FROM generate_series(0, 4) g, (SELECT id FROM challenges ORDER BY id LIMIT 1) ch
  ON CONFLICT (user_id, challenge_id, day) DO UPDATE SET correct = true;

  -- Todos os troféus
  INSERT INTO user_achievements (user_id, achievement_id)
  SELECT uid, a.id FROM achievements a
  ON CONFLICT DO NOTHING;

  -- Todos os itens da loja (de presente: não gasta XP)
  INSERT INTO user_items (user_id, item_id)
  SELECT uid, s.id FROM shop_items s WHERE s.price > 0
  ON CONFLICT DO NOTHING;

  -- Atividade recente (só acrescenta o que ainda não tem)
  INSERT INTO activity_log (user_id, label, xp, created_at)
  SELECT uid, v.label, v.xp, now() - v.ago
    FROM (VALUES
      ('Olá, Mundo!',                         20, interval '1 hour'),
      ('Desafio da semana: Dá pra desvendar o padrão?', 50, interval '3 hours'),
      ('Receitas de código',                  20, interval '1 day'),
      ('Detetive de bugs',                    20, interval '2 days'),
      ('De novo e de novo',                   20, interval '3 days'),
      ('Se isso, então aquilo',               20, interval '4 days')
    ) AS v(label, xp, ago)
   WHERE NOT EXISTS (SELECT 1 FROM activity_log a WHERE a.user_id = uid AND a.label = v.label);

  RAISE NOTICE 'Pronto! Perfil "walisson" (id %) completo.', uid;
END $$;
