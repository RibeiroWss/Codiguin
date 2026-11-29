-- Apelidos únicos: cada apelido pertence a uma só conta (e a uma só senha).
-- Rode no pgAdmin (Query Tool) se você já tem o banco criado. Pode rodar mais de uma vez.

-- 1) Veja antes se há apelidos repetidos (só informativo):
--    SELECT lower(name) AS apelido, count(*) FROM users WHERE NOT is_guest GROUP BY 1 HAVING count(*) > 1;

-- 2) Se houver repetidos, a conta mais antiga fica com o apelido e as outras
--    ganham "#id" no final (ex.: "ana" vira "ana#7"). A senha de cada uma não muda.
UPDATE users u
   SET name = u.name || '#' || u.id
 WHERE NOT u.is_guest
   AND EXISTS (
     SELECT 1 FROM users o
      WHERE NOT o.is_guest
        AND lower(o.name) = lower(u.name)
        AND o.id < u.id
   );

-- 3) Garante no banco que o apelido não se repete (maiúsculas/minúsculas contam como iguais).
--    Visitantes ("Visitante") ficam de fora e não conflitam com ninguém.
CREATE UNIQUE INDEX IF NOT EXISTS users_name_unique ON users (lower(name)) WHERE NOT is_guest;
