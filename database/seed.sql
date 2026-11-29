-- Regras: médio = nível 3 + 2 cursos fáceis | difícil = nível 10 + 3 cursos médios
INSERT INTO difficulty_rules VALUES
  ('facil', 1, 0, NULL),
  ('medio', 3, 2, 'facil'),
  ('dificil', 10, 3, 'medio');

-- A ordem dos ids importa: o curso 1 é onde todo mundo começa
INSERT INTO courses (topic, difficulty, theme, banner_text, title, minutes) VALUES
 ('Algoritmos', 'facil',   'purple', '1 › 2 › 3',      'Fala, computador!',     10),
 ('Variáveis',  'facil',   'green',  'idade = 10',     'Caixinhas mágicas',      8),
 ('Condições',  'facil',   'purple', 'se chover…',     'Se isso, então aquilo', 12),
 ('Repetição',  'medio',   'indigo', 'repita 3x',      'De novo e de novo',     10),
 ('Depuração',  'medio',   'purple', 'achei o bug!',   'Detetive de bugs',       9),
 ('Funções',    'medio',   'green',  'função()',       'Receitas de código',    11),
 ('Listas',     'medio',   'indigo', '[1, 2, 3]',      'O trem dos dados',      12),
 ('Projeto',    'medio',   'purple', 'acertou?',       'Jogo da adivinhação',   15),
 ('HTML',       'dificil', 'indigo', '<h1>Oi!</h1>',   'Olá, Mundo!',           15);

INSERT INTO lessons (course_id, position, title)
SELECT v.course_id, t.ord::int, t.title
FROM (VALUES
 (1, ARRAY['O que é um algoritmo?','Receita de brigadeiro','Passo a passo na ordem certa','Dando ordens ao robô','Achando a ordem embaralhada','Desafio: o caminho do robô']),
 (2, ARRAY['O que é uma variável?','Guardando números','Guardando palavras','Mudando o que tem na caixa','Somando caixinhas','Desafio: o placar do jogo']),
 (3, ARRAY['Perguntas de sim ou não','Se chover, leve guarda-chuva','Senão, faça outra coisa','Duas escolhas, um caminho','Comparando valores','E, ou, não','Escolhas dentro de escolhas','Desafio: o jogo das portas']),
 (4, ARRAY['Por que repetir?','Repita 3 vezes','Contando enquanto repete','Enquanto der, continue','Cuidado com o loop infinito','Loops dentro de loops','Desenhando com loops','Desafio: a escada de estrelas']),
 (5, ARRAY['O que é um bug?','Lendo a mensagem de erro','Testando passo a passo','Caçando o erro no código','Bugs que parecem certos','Desafio: conserte o robô']),
 (6, ARRAY['O que é uma função?','Criando sua função','Dando ingredientes à função','Devolvendo um resultado','Funções que chamam funções','Desafio: a fábrica de sanduíches']),
 (7, ARRAY['Vagões e posições','Montando uma lista','Pegando um item','Colocando e tirando itens','Passeando pela lista com loop','Desafio: a lista de compras']),
 (8, ARRAY['Planejando o jogo','Sorteando um número','Dicas: maior ou menor?','Contando as tentativas','Seu jogo está pronto!']),
 (9, ARRAY['O que é uma página da web?','Sua primeira tag','Títulos e parágrafos','Listas no site','Imagens e links','Cores e estilo','Montando sua página','Desafio: seu site no ar'])
) AS v(course_id, titles)
CROSS JOIN LATERAL unnest(v.titles) WITH ORDINALITY AS t(title, ord);

-- Usuária de demonstração (nível 8, sem senha: só serve para popular dados)
INSERT INTO users (name, xp, daily_goal_min) VALUES ('Letícia Rodrigues', 1100, 30);

INSERT INTO enrollments (user_id, course_id, lessons_done, last_accessed_at) VALUES
 (1, 1, 6, now() - interval '5 days'),
 (1, 2, 6, now() - interval '3 days'),
 (1, 3, 4, now()),
 (1, 4, 3, now() - interval '1 day');

INSERT INTO daily_activity (user_id, day, minutes) VALUES
 (1, CURRENT_DATE - 4, 30), (1, CURRENT_DATE - 3, 35), (1, CURRENT_DATE - 2, 30),
 (1, CURRENT_DATE - 1, 40), (1, CURRENT_DATE,     18);

INSERT INTO challenges (title, description, xp, minutes, sequence, answer) VALUES
 ('Dá pra desvendar o padrão?', 'Dê uma esticadinha no cérebro. Você consegue!', 50, 3, '{2,4,8}', 16);

-- rule: first_course | streak:N | course:ID | level:N | week_minutes:N | challenges:N
INSERT INTO achievements (name, description, icon, theme, target_streak, rule, sort) VALUES
 ('Primeiro código',     'Terminou o seu primeiro curso',      'code',   'purple', NULL, 'first_course',     1),
 ('Fogo no loop',        'Codou 5 dias seguidos',              'flame',  'orange', NULL, 'streak:5',         2),
 ('Caçador de bugs',     'Terminou o curso Detetive de bugs',  'bug',    'green',  NULL, 'course:5',         3),
 ('Sequência de 7 dias', 'Codou 7 dias seguidos',              'flame',  'orange', 7,    'streak:7',         4),
 ('Mestre dos loops',    'Termine De novo e de novo',          'repeat', 'purple', NULL, 'course:4',         5),
 ('Rei do “se”',         'Termine Se isso, então aquilo',      'branch', 'green',  NULL, 'course:3',         6),
 ('Dono das variáveis',  'Termine Caixinhas mágicas',          'box',    'purple', NULL, 'course:2',         7),
 ('Detetive de padrões', 'Acerte o desafio do dia em 5 dias',  'search', 'orange', NULL, 'challenges:5',     8),
 ('Receitas prontas',    'Termine Receitas de código',         'wand',   'green',  NULL, 'course:6',         9),
 ('Maratonista',         'Codar 3 h em uma semana',            'timer',  'orange', NULL, 'week_minutes:180', 10),
 ('Nível 10',            'Chegue ao nível 10',                 'trophy', 'purple', NULL, 'level:10',         11),
 ('Olá, Mundo!',         'Coloque seu primeiro site no ar',    'globe',  'green',  NULL, 'course:9',         12);

INSERT INTO user_achievements (user_id, achievement_id) VALUES (1,1),(1,2),(1,7);

INSERT INTO activity_log (user_id, label, xp, created_at) VALUES
 (1, 'Duas escolhas, um caminho', 20, now()),
 (1, 'Contando enquanto repete', 20, now() - interval '1 day'),
 (1, 'Desafio da semana: Dá pra desvendar o padrão?', 50, now() - interval '1 day'),
 (1, 'Desafio: o placar do jogo', 20, now() - interval '3 days');

-- Conteúdo dos cursos e das lições
UPDATE courses SET emoji = $q$🤖$q$, summary = $q$Dê ordens passo a passo$q$, description = $q$Dê ordens passo a passo e veja o computador obedecer.$q$ WHERE id = 1;
UPDATE courses SET emoji = $q$📦$q$, summary = $q$Caixinhas que guardam valores$q$, description = $q$Guarde números e palavras em caixinhas com nome.$q$ WHERE id = 2;
UPDATE courses SET emoji = $q$☔$q$, summary = $q$Escolhas e caminhos$q$, description = $q$Escolhas e caminhos: ensine o computador a decidir.$q$ WHERE id = 3;
UPDATE courses SET emoji = $q$🔁$q$, summary = $q$Loops sem medo$q$, description = $q$Faça o computador repetir tarefas sem cansar.$q$ WHERE id = 4;
UPDATE courses SET emoji = $q$🐞$q$, summary = $q$Ache e conserte erros$q$, description = $q$Ache e conserte erros como um detetive.$q$ WHERE id = 5;
UPDATE courses SET emoji = $q$🪄$q$, summary = $q$Escreva uma vez, use sempre$q$, description = $q$Crie receitas de código e use quando quiser.$q$ WHERE id = 6;
UPDATE courses SET emoji = $q$🚂$q$, summary = $q$Vagões cheios de valores$q$, description = $q$Guarde vários valores juntos em uma lista.$q$ WHERE id = 7;
UPDATE courses SET emoji = $q$🎯$q$, summary = $q$Seu primeiro joguinho$q$, description = $q$Junte tudo o que aprendeu e crie seu primeiro jogo.$q$ WHERE id = 8;
UPDATE courses SET emoji = $q$🌎$q$, summary = $q$Seu primeiro site no ar$q$, description = $q$Escreva sua primeira página da web e coloque o site no ar.$q$ WHERE id = 9;

UPDATE lessons SET intro = $q$Um **algoritmo** é uma lista de passos, na ordem certa, para resolver um problema. Receitas e jogos têm algoritmos!$q$, code = NULL, prompt = $q$Qual destes é um algoritmo?$q$,
  options = ARRAY[$q$Uma foto do seu cachorro$q$, $q$Uma música tocando alto$q$, $q$Passos para escovar os dentes, um depois do outro$q$], correct = 2, explanations = ARRAY[$q$Uma foto mostra algo, mas não diz o que fazer passo a passo. Algoritmo precisa de **passos**.$q$, $q$Música é legal, mas não é uma lista de passos para resolver algo.$q$, $q$Isso! Escovar os dentes tem passos em ordem: pegar a escova, colocar a pasta, escovar. Isso é um **algoritmo**.$q$]
 WHERE course_id = 1 AND position = 1;
UPDATE lessons SET intro = $q$Para fazer brigadeiro a **ordem** importa: não dá para enrolar a bolinha antes de cozinhar!$q$, code = NULL, prompt = $q$Qual passo vem primeiro?$q$,
  options = ARRAY[$q$Passar no granulado$q$, $q$Misturar leite condensado, chocolate e manteiga na panela$q$, $q$Enrolar as bolinhas$q$], correct = 1, explanations = ARRAY[$q$O granulado é o último toque. Antes dele, a massa precisa estar pronta.$q$, $q$Perfeito! Primeiro misturamos e cozinhamos. Só depois dá para enrolar e passar no granulado.$q$, $q$Quase! Mas a massa ainda nem existe. Primeiro precisamos **cozinhar a mistura**.$q$]
 WHERE course_id = 1 AND position = 2;
UPDATE lessons SET intro = $q$Se a ordem dos passos muda, o resultado muda também. O robô só faz o que mandamos, **na ordem** que mandamos.$q$, code = $q$1. Abrir a porta
2. Entrar
3. Fechar a porta$q$, prompt = $q$O robô precisa entrar na sala. Qual ordem funciona?$q$,
  options = ARRAY[$q$Abrir a porta, entrar, fechar a porta$q$, $q$Entrar, abrir a porta, fechar a porta$q$, $q$Fechar a porta, abrir a porta, entrar$q$], correct = 0, explanations = ARRAY[$q$Isso! Primeiro abrimos, depois entramos e só então fechamos a porta.$q$, $q$O robô bateria na porta fechada! É preciso **abrir antes de entrar**.$q$, $q$Fechar e abrir logo em seguida não leva o robô a lugar nenhum. Falta entrar!$q$]
 WHERE course_id = 1 AND position = 3;
UPDATE lessons SET intro = $q$Cada ordem muda a posição ou a direção do robô. Acompanhe uma por uma, como se você fosse o robô.$q$, code = $q$ande 2
vire à direita
ande 1$q$, prompt = $q$O robô começa olhando para cima (norte). Depois dessas ordens, para onde ele está olhando?$q$,
  options = ARRAY[$q$Para cima (norte)$q$, $q$Para baixo (sul)$q$, $q$Para a direita (leste)$q$], correct = 2, explanations = ARRAY[$q$Quase! Mas houve um **vire à direita** no meio do caminho, então a direção mudou.$q$, $q$Para ficar olhando para baixo ele precisaria virar duas vezes.$q$, $q$Acertou! O comando **vire à direita** troca a direção para o leste. Andar não muda para onde ele olha.$q$]
 WHERE course_id = 1 AND position = 4;
UPDATE lessons SET intro = $q$Quando os passos estão embaralhados, pense no que precisa acontecer **antes** de quê.$q$, code = NULL, prompt = $q$Escovar os dentes: 1) enxaguar, 2) colocar pasta, 3) escovar. Qual é a ordem certa?$q$,
  options = ARRAY[$q$3, 1, 2$q$, $q$2, 3, 1$q$, $q$1, 2, 3$q$], correct = 1, explanations = ARRAY[$q$Escovar sem pasta não vale! A pasta vem antes de escovar.$q$, $q$Isso aí! Colocar a pasta, escovar e por último enxaguar.$q$, $q$Enxaguar primeiro? Aí ainda não teria nada para tirar da boca. **Pasta e escova vêm antes**.$q$]
 WHERE course_id = 1 AND position = 5;
UPDATE lessons SET intro = $q$Hora de juntar tudo! Conte quantos passos o robô anda ao todo.$q$, code = $q$ande 3
vire à esquerda
ande 2$q$, prompt = $q$Quantos passos o robô anda no total?$q$,
  options = ARRAY[$q$5$q$, $q$3$q$, $q$2$q$], correct = 0, explanations = ARRAY[$q$Mandou bem! Ele anda **3** e depois **2**: 3 + 2 = 5 passos. Virar não conta como passo.$q$, $q$Esse é só o primeiro trecho. Ainda tem mais um **ande 2**.$q$, $q$Esse é só o segundo trecho. Falta somar o primeiro **ande 3**.$q$]
 WHERE course_id = 1 AND position = 6;
UPDATE lessons SET intro = $q$Uma **variável** é uma caixinha com um nome, onde guardamos um valor.$q$, code = $q$idade = 10$q$, prompt = $q$O que está guardado na caixinha idade?$q$,
  options = ARRAY[$q$idade$q$, $q$Nada$q$, $q$10$q$], correct = 2, explanations = ARRAY[$q$**idade** é o nome da caixinha, não o que tem dentro dela.$q$, $q$A linha **idade = 10** colocou o 10 lá dentro, então ela não está vazia.$q$, $q$Isso! A caixinha **idade** guarda o valor **10**.$q$]
 WHERE course_id = 2 AND position = 1;
UPDATE lessons SET intro = $q$Variáveis guardam números e dá para fazer contas com eles.$q$, code = $q$pontos = 5
pontos = pontos + 3$q$, prompt = $q$Quanto vale pontos no final?$q$,
  options = ARRAY[$q$3$q$, $q$8$q$, $q$5$q$], correct = 1, explanations = ARRAY[$q$O 3 é só o que foi somado. A caixinha tinha 5 antes!$q$, $q$Acertou! Pegamos o 5 que estava na caixinha, somamos 3 e guardamos **8**.$q$, $q$Esse era o valor antes da segunda linha. Depois, somamos 3.$q$]
 WHERE course_id = 2 AND position = 2;
UPDATE lessons SET intro = $q$Além de números, as caixinhas guardam **palavras**. As palavras ficam entre aspas.$q$, code = $q$nome = "Leti"$q$, prompt = $q$O que está guardado em nome?$q$,
  options = ARRAY[$q$Leti$q$, $q$nome$q$, $q$Letícia$q$], correct = 0, explanations = ARRAY[$q$Isso! A caixinha **nome** guarda a palavra **Leti**.$q$, $q$**nome** é o nome da caixinha. Dentro dela está o que aparece entre aspas.$q$, $q$Olhe de novo as aspas: o valor guardado é outro.$q$]
 WHERE course_id = 2 AND position = 3;
UPDATE lessons SET intro = $q$Dá para trocar o que está na caixinha. O valor novo **substitui** o antigo.$q$, code = $q$vidas = 3
vidas = 2$q$, prompt = $q$Quanto vale vidas no final?$q$,
  options = ARRAY[$q$3$q$, $q$5$q$, $q$2$q$], correct = 2, explanations = ARRAY[$q$Esse era o valor antes. A segunda linha trocou o conteúdo.$q$, $q$Nada foi somado: a segunda linha **troca** o valor, não soma.$q$, $q$Isso! O valor novo (**2**) tomou o lugar do **3**.$q$]
 WHERE course_id = 2 AND position = 4;
UPDATE lessons SET intro = $q$Dá para somar caixinhas: o computador pega os valores de dentro e faz a conta.$q$, code = $q$a = 4
b = 6
soma = a + b$q$, prompt = $q$Quanto vale soma?$q$,
  options = ARRAY[$q$2$q$, $q$10$q$, $q$46$q$], correct = 1, explanations = ARRAY[$q$Para chegar em 2 seria uma subtração. Aqui é soma.$q$, $q$Mandou bem! 4 + 6 = **10**.$q$, $q$46 seria juntar os dois números como texto. Aqui o **+** soma números.$q$]
 WHERE course_id = 2 AND position = 5;
UPDATE lessons SET intro = $q$Vamos montar o placar de um jogo usando uma variável.$q$, code = $q$placar = 0
placar = placar + 10
placar = placar + 5$q$, prompt = $q$Qual é o placar final?$q$,
  options = ARRAY[$q$15$q$, $q$10$q$, $q$5$q$], correct = 0, explanations = ARRAY[$q$Isso! 0 + 10 = 10, e depois 10 + 5 = **15**.$q$, $q$Esse é o placar depois da segunda linha. Ainda falta somar o 5.$q$, $q$O 5 é só o último ponto. O placar já tinha 10!$q$]
 WHERE course_id = 2 AND position = 6;
UPDATE lessons SET intro = $q$O computador toma decisões com perguntas de **sim ou não**.$q$, code = $q$chovendo = sim$q$, prompt = $q$Qual destas é uma pergunta de sim ou não?$q$,
  options = ARRAY[$q$Qual é o seu nome?$q$, $q$Quantos anos você tem?$q$, $q$Está chovendo?$q$], correct = 2, explanations = ARRAY[$q$Essa pergunta pede um nome, não um sim ou não.$q$, $q$Essa pergunta pede um número, não um sim ou não.$q$, $q$Isso! A resposta de “Está chovendo?” é **sim** ou **não**.$q$]
 WHERE course_id = 3 AND position = 1;
UPDATE lessons SET intro = $q$Com o **se**, o computador só faz algo quando a pergunta for sim.$q$, code = $q$se chovendo:
    mostre "Leve o guarda-chuva!"$q$, prompt = $q$Se chovendo for sim, o que aparece?$q$,
  options = ARRAY[$q$Um erro$q$, $q$Leve o guarda-chuva!$q$, $q$Nada$q$], correct = 1, explanations = ARRAY[$q$Está tudo certo no código, então não há erro nenhum.$q$, $q$Acertou! Como chovendo é **sim**, a mensagem aparece.$q$, $q$Como chovendo é **sim**, o computador entra no **se** e mostra a mensagem.$q$]
 WHERE course_id = 3 AND position = 2;
UPDATE lessons SET intro = $q$O **senão** é o plano B: roda quando a resposta do **se** for não.$q$, code = $q$se chovendo:
    mostre "Guarda-chuva!"
senão:
    mostre "Óculos de sol!"$q$, prompt = $q$Se não estiver chovendo, o que aparece?$q$,
  options = ARRAY[$q$Óculos de sol!$q$, $q$Guarda-chuva!$q$, $q$Os dois$q$], correct = 0, explanations = ARRAY[$q$Isso! Sem chuva, o computador vai para o **senão**.$q$, $q$Esse é o caminho do **se**, que só roda quando está chovendo.$q$, $q$O computador escolhe **um** dos caminhos, nunca os dois.$q$]
 WHERE course_id = 3 AND position = 3;
UPDATE lessons SET intro = $q$Dá para comparar números: **>=** quer dizer “maior ou igual”.$q$, code = $q$nota = 9
se nota >= 7:
    mostre "Passou!"
senão:
    mostre "Estude mais"$q$, prompt = $q$O que aparece?$q$,
  options = ARRAY[$q$Estude mais$q$, $q$Nada$q$, $q$Passou!$q$], correct = 2, explanations = ARRAY[$q$Esse é o caminho do **senão**, mas 9 é maior que 7, então o **se** vale.$q$, $q$Sempre aparece algo: ou a mensagem do **se** ou a do **senão**.$q$, $q$Acertou! 9 é maior ou igual a 7, então aparece **Passou!**.$q$]
 WHERE course_id = 3 AND position = 4;
UPDATE lessons SET intro = $q$O computador adora comparar! Ele olha dois valores e responde **sim** ou **não**. Use **>** para “maior que”. Veja:$q$, code = $q$idade = 10
se idade > 8:
    mostre "Pode entrar!"
senão:
    mostre "Ainda não!"$q$, prompt = $q$E se a idade fosse 7? O que aparece na tela?$q$,
  options = ARRAY[$q$Pode entrar!$q$, $q$Ainda não!$q$, $q$Nada aparece$q$], correct = 1, explanations = ARRAY[$q$Boa tentativa! Você olhou a **primeira** mensagem, mas repare: ela só aparece quando a idade é **maior que 8**. Aqui a idade é 7, e **7 não é maior que 8**. Então o computador pula para o **senão**.$q$, $q$Acertou! Você viu que **7 não é maior que 8**, então o computador foi pro **senão** e mostrou **“Ainda não!”**.$q$, $q$Algo sempre aparece: ou a mensagem do **se** ou a do **senão**. Pense: 7 é maior que 8?$q$]
 WHERE course_id = 3 AND position = 5;
UPDATE lessons SET intro = $q$Com **e**, as duas perguntas precisam ser sim. Com **ou**, basta uma. O **não** inverte a resposta.$q$, code = $q$idade = 9
se idade > 8 e idade < 12:
    mostre "Entra!"$q$, prompt = $q$Com idade 9, o que acontece?$q$,
  options = ARRAY[$q$Mostra Entra!$q$, $q$Não mostra nada$q$, $q$Dá erro$q$], correct = 0, explanations = ARRAY[$q$Isso! 9 é maior que 8 **e** menor que 12. As duas são sim, então entra.$q$, $q$Teste as duas perguntas: 9 > 8 é sim, e 9 < 12 também é sim.$q$, $q$O código está certo, então não dá erro.$q$]
 WHERE course_id = 3 AND position = 6;
UPDATE lessons SET intro = $q$Dá para colocar um **se** dentro de outro. Primeiro o de fora, depois o de dentro.$q$, code = $q$idade = 8
tem_ingresso = sim
se tem_ingresso:
    se idade > 10:
        mostre "Sala 1"
    senão:
        mostre "Sala 2"$q$, prompt = $q$Com idade 8 e ingresso, qual sala aparece?$q$,
  options = ARRAY[$q$Sala 1$q$, $q$Nenhuma$q$, $q$Sala 2$q$], correct = 2, explanations = ARRAY[$q$A Sala 1 só aparece se a idade for maior que 10. Aqui é 8.$q$, $q$Como tem ingresso, o computador entra no primeiro **se**. Alguma sala aparece.$q$, $q$Acertou! Tem ingresso, então entra no primeiro **se**. Mas 8 não é maior que 10, então vai para o **senão**: **Sala 2**.$q$]
 WHERE course_id = 3 AND position = 7;
UPDATE lessons SET intro = $q$Use **senão se** para testar várias possibilidades, uma depois da outra.$q$, code = $q$porta = 2
se porta == 1:
    mostre "Tesouro!"
senão se porta == 2:
    mostre "Dragão!"
senão:
    mostre "Vazio"$q$, prompt = $q$O que aparece?$q$,
  options = ARRAY[$q$Vazio$q$, $q$Dragão!$q$, $q$Tesouro!$q$], correct = 1, explanations = ARRAY[$q$O **Vazio** só aparece se a porta não for 1 nem 2.$q$, $q$Mandou bem! A porta é a **2**, então o computador mostra **Dragão!**.$q$, $q$O tesouro está na porta 1, mas a escolhida foi a 2.$q$]
 WHERE course_id = 3 AND position = 8;
UPDATE lessons SET intro = $q$Um **loop** manda o computador repetir uma tarefa sem a gente escrever tudo de novo.$q$, code = NULL, prompt = $q$Para dizer “oi” 100 vezes, o melhor jeito é:$q$,
  options = ARRAY[$q$Escrever 100 linhas$q$, $q$Pedir para um amigo$q$, $q$Usar um loop$q$], correct = 2, explanations = ARRAY[$q$Funcionaria, mas seria cansativo! Loops existem para evitar isso.$q$, $q$O computador faz isso sozinho, e bem rápido!$q$, $q$Isso! Com um loop, escrevemos **uma vez** e o computador repete.$q$]
 WHERE course_id = 4 AND position = 1;
UPDATE lessons SET intro = $q$O **repita** diz quantas vezes o bloco de baixo roda.$q$, code = $q$repita 3 vezes:
    mostre "Oi!"$q$, prompt = $q$Quantas vezes aparece Oi!?$q$,
  options = ARRAY[$q$4$q$, $q$3$q$, $q$1$q$], correct = 1, explanations = ARRAY[$q$O número depois do **repita** é exatamente quantas vezes: 3.$q$, $q$Acertou! O bloco roda **3** vezes.$q$, $q$Só uma vez seria sem o loop. Aqui o bloco é repetido.$q$]
 WHERE course_id = 4 AND position = 2;
UPDATE lessons SET intro = $q$O **para** conta sozinho: a variável muda a cada volta.$q$, code = $q$para i de 1 até 3:
    mostre i$q$, prompt = $q$O que aparece?$q$,
  options = ARRAY[$q$1, 2, 3$q$, $q$3, 3, 3$q$, $q$0, 1, 2$q$], correct = 0, explanations = ARRAY[$q$Isso! O **i** começa em 1 e vai até 3, mostrando um número por volta.$q$, $q$O **i** muda a cada volta, então não mostra sempre 3.$q$, $q$A contagem começa em **1**, como está no código.$q$]
 WHERE course_id = 4 AND position = 3;
UPDATE lessons SET intro = $q$O **enquanto** repete até a condição deixar de ser verdadeira.$q$, code = $q$n = 1
enquanto n < 4:
    mostre n
    n = n + 1$q$, prompt = $q$Qual é o último número mostrado?$q$,
  options = ARRAY[$q$4$q$, $q$1$q$, $q$3$q$], correct = 2, explanations = ARRAY[$q$Com n = 4 a condição n < 4 já é falsa, então o 4 nunca é mostrado.$q$, $q$O 1 é o primeiro, mas o loop continua enquanto n < 4.$q$, $q$Acertou! Quando n vira 4, a condição **n < 4** deixa de valer e o loop para. O último número mostrado é **3**.$q$]
 WHERE course_id = 4 AND position = 4;
UPDATE lessons SET intro = $q$Se a condição nunca muda, o loop **nunca termina**. Isso se chama loop infinito.$q$, code = $q$n = 1
enquanto n < 4:
    mostre n$q$, prompt = $q$O que acontece?$q$,
  options = ARRAY[$q$Mostra 1, 2, 3$q$, $q$Mostra 1 para sempre$q$, $q$Para sozinho$q$], correct = 1, explanations = ARRAY[$q$Para mostrar 1, 2, 3 faltaria somar 1 ao n dentro do loop.$q$, $q$Isso! Ninguém aumenta o **n**, então n < 4 continua sendo sim para sempre.$q$, $q$Para parar, o n precisaria mudar. Aqui ele fica em 1.$q$]
 WHERE course_id = 4 AND position = 5;
UPDATE lessons SET intro = $q$Um loop pode ter outro loop dentro. O de dentro roda inteiro a cada volta do de fora.$q$, code = $q$repita 2 vezes:
    repita 3 vezes:
        mostre "*"$q$, prompt = $q$Quantas estrelas aparecem?$q$,
  options = ARRAY[$q$6$q$, $q$5$q$, $q$3$q$], correct = 0, explanations = ARRAY[$q$Acertou! 2 voltas de fora × 3 de dentro = **6** estrelas.$q$, $q$Não é 2 + 3: o de dentro roda 3 vezes **em cada** volta do de fora.$q$, $q$Seriam 3 só se o de fora rodasse uma vez.$q$]
 WHERE course_id = 4 AND position = 6;
UPDATE lessons SET intro = $q$Com loops dá para desenhar! **pule linha** manda o próximo texto para a linha de baixo.$q$, code = $q$repita 3 vezes:
    mostre "*"
    pule linha$q$, prompt = $q$O que aparece na tela?$q$,
  options = ARRAY[$q$Uma linha com três estrelas$q$, $q$Uma estrela só$q$, $q$Três linhas, cada uma com uma estrela$q$], correct = 2, explanations = ARRAY[$q$Como há **pule linha** em cada volta, as estrelas ficam uma embaixo da outra.$q$, $q$O loop roda 3 vezes, então são 3 estrelas.$q$, $q$Isso! A cada volta aparece uma estrela e a linha pula.$q$]
 WHERE course_id = 4 AND position = 7;
UPDATE lessons SET intro = $q$Vamos montar uma escada: cada linha tem uma estrela a mais que a anterior.$q$, code = $q$para i de 1 até 3:
    mostre "*" repetido i vezes$q$, prompt = $q$Quantas estrelas tem a última linha?$q$,
  options = ARRAY[$q$6$q$, $q$3$q$, $q$1$q$], correct = 1, explanations = ARRAY[$q$6 seria o total de todas as linhas (1 + 2 + 3), mas a pergunta é sobre a última.$q$, $q$Acertou! Na última volta o **i** vale 3, então são **3** estrelas.$q$, $q$1 estrela é a primeira linha. A última é quando i = 3.$q$]
 WHERE course_id = 4 AND position = 8;
UPDATE lessons SET intro = $q$**Bug** é um erro escondido no código. Achar e consertar bugs é uma super habilidade!$q$, code = NULL, prompt = $q$O que é um bug no código?$q$,
  options = ARRAY[$q$Um inseto dentro do computador$q$, $q$Um tipo de jogo$q$, $q$Um erro que faz o programa não funcionar direito$q$], correct = 2, explanations = ARRAY[$q$Já houve um inseto de verdade em um computador gigante, mas hoje bug é um **erro** no código.$q$, $q$Bug não é jogo: é um erro que a gente caça e conserta.$q$, $q$Isso! Bug é um **erro no código**. O nome vem de uma história antiga, mas hoje é só isso mesmo.$q$]
 WHERE course_id = 5 AND position = 1;
UPDATE lessons SET intro = $q$O computador avisa quando algo está errado. Ler a **mensagem de erro** é o primeiro passo.$q$, code = $q$mostre "Oi$q$, prompt = $q$A mensagem diz: faltou fechar as aspas. O que consertar?$q$,
  options = ARRAY[$q$Trocar de computador$q$, $q$Fechar as aspas no final$q$, $q$Apagar o código todo$q$], correct = 1, explanations = ARRAY[$q$O computador está ótimo. O problema é só uma aspas esquecida.$q$, $q$Acertou! É só colocar a aspas que faltava: **mostre "Oi"**.$q$, $q$Não precisa apagar tudo! O erro está em um lugar só.$q$]
 WHERE course_id = 5 AND position = 2;
UPDATE lessons SET intro = $q$Para achar um bug, teste o código **passo a passo**, como se fosse o computador.$q$, code = $q$a = 2
b = 3
soma = a - b$q$, prompt = $q$Queríamos somar, mas soma deu -1. Onde está o bug?$q$,
  options = ARRAY[$q$No sinal: deveria ser +$q$, $q$Em a = 2$q$, $q$Em b = 3$q$], correct = 0, explanations = ARRAY[$q$Isso! Com **a - b** o resultado é -1. Trocando por **a + b** dá 5.$q$, $q$O valor de a está certo. O erro está na conta.$q$, $q$O valor de b está certo. O erro está na conta.$q$]
 WHERE course_id = 5 AND position = 3;
UPDATE lessons SET intro = $q$Bugs gostam de se esconder em pequenos detalhes, como um sinal esquecido.$q$, code = $q$se idade > 8
    mostre "Entra"$q$, prompt = $q$O que está faltando nesse código?$q$,
  options = ARRAY[$q$Mais um número$q$, $q$Nada, está certo$q$, $q$Os dois pontos (:) depois da condição$q$], correct = 2, explanations = ARRAY[$q$Números não faltam. O problema é de escrita.$q$, $q$Quase certo! Mas falta um sinal bem pequenininho depois de **8**.$q$, $q$Acertou! Depois da condição do **se** precisamos dos **dois pontos**.$q$]
 WHERE course_id = 5 AND position = 4;
UPDATE lessons SET intro = $q$Alguns bugs parecem certos, mas fazem algo diferente do que queremos.$q$, code = $q$para i de 1 até 3:
    mostre i$q$, prompt = $q$Queríamos mostrar 1, 2, 3 e 4. Como consertar?$q$,
  options = ARRAY[$q$Apagar o loop$q$, $q$Trocar o 3 por 4$q$, $q$Trocar o i por 4$q$], correct = 1, explanations = ARRAY[$q$Sem o loop não conseguimos contar nada.$q$, $q$Isso! O loop vai até o número depois do **até**, então ele precisa ser **4**.$q$, $q$Isso mostraria só o número 4 várias vezes. Queremos contar até 4.$q$]
 WHERE course_id = 5 AND position = 5;
UPDATE lessons SET intro = $q$Hora de consertar o robô! Ele deveria andar em formato de quadrado.$q$, code = $q$repita 3 vezes:
    ande 1
    vire à direita$q$, prompt = $q$Para fazer um quadrado completo, o que mudar?$q$,
  options = ARRAY[$q$Trocar 3 por 4$q$, $q$Trocar ande por vire$q$, $q$Nada, já está certo$q$], correct = 0, explanations = ARRAY[$q$Acertou! Um quadrado tem **4 lados**, então o robô precisa repetir **4** vezes.$q$, $q$Se só trocar os comandos, o robô não andaria mais.$q$, $q$Com 3 vezes ele faz só 3 lados do quadrado. Falta um!$q$]
 WHERE course_id = 5 AND position = 6;
UPDATE lessons SET intro = $q$Uma **função** é uma receita com nome: escrevemos uma vez e usamos sempre que quisermos.$q$, code = NULL, prompt = $q$Para que serve uma função?$q$,
  options = ARRAY[$q$Desligar o computador$q$, $q$Mudar a cor da tela$q$, $q$Guardar passos para usar de novo$q$], correct = 2, explanations = ARRAY[$q$Funções não desligam nada: elas guardam passos.$q$, $q$Elas até podem mudar cores, mas o objetivo delas é guardar passos.$q$, $q$Isso! Função guarda um grupo de passos com um **nome**.$q$]
 WHERE course_id = 6 AND position = 1;
UPDATE lessons SET intro = $q$Primeiro **criamos** a função. Depois **chamamos** pelo nome para ela rodar.$q$, code = $q$função dizer_oi():
    mostre "Oi!"

dizer_oi()$q$, prompt = $q$O que aparece?$q$,
  options = ARRAY[$q$dizer_oi$q$, $q$Oi!$q$, $q$Nada$q$], correct = 1, explanations = ARRAY[$q$O nome da função é só o nome. Quando chamada, ela faz o que está dentro.$q$, $q$Acertou! A última linha **chama** a função, e ela mostra **Oi!**.$q$, $q$Criar a função não basta: a última linha chama a função, então algo aparece.$q$]
 WHERE course_id = 6 AND position = 2;
UPDATE lessons SET intro = $q$Funções podem receber **ingredientes** (valores) para trabalhar.$q$, code = $q$função dobro(n):
    mostre n * 2

dobro(4)$q$, prompt = $q$O que aparece?$q$,
  options = ARRAY[$q$8$q$, $q$4$q$, $q$2$q$], correct = 0, explanations = ARRAY[$q$Isso! O **n** vale 4 e 4 × 2 = **8**.$q$, $q$O 4 é o ingrediente que entrou. A função multiplica por 2.$q$, $q$O 2 é só o multiplicador. O n vale 4!$q$]
 WHERE course_id = 6 AND position = 3;
UPDATE lessons SET intro = $q$Uma função pode **devolver** um resultado para quem chamou.$q$, code = $q$função soma(a, b):
    devolva a + b

x = soma(2, 3)$q$, prompt = $q$Quanto vale x?$q$,
  options = ARRAY[$q$23$q$, $q$Nada$q$, $q$5$q$], correct = 2, explanations = ARRAY[$q$Aqui o **+** soma números, não junta como texto.$q$, $q$A função devolve algo, então o x guarda esse valor.$q$, $q$Acertou! A função devolve 2 + 3 = **5**, e o x guarda isso.$q$]
 WHERE course_id = 6 AND position = 4;
UPDATE lessons SET intro = $q$Uma função pode chamar outra função. É como uma receita que usa outra receita.$q$, code = $q$função dobro(n):
    devolva n * 2

função quadruplo(n):
    devolva dobro(dobro(n))

mostre quadruplo(3)$q$, prompt = $q$O que aparece?$q$,
  options = ARRAY[$q$9$q$, $q$12$q$, $q$6$q$], correct = 1, explanations = ARRAY[$q$9 seria 3 × 3. Aqui multiplicamos por 2 duas vezes.$q$, $q$Isso! dobro(3) = 6 e dobro(6) = **12**.$q$, $q$6 é só o primeiro dobro. A função usa o dobro **duas vezes**.$q$]
 WHERE course_id = 6 AND position = 5;
UPDATE lessons SET intro = $q$Vamos montar uma fábrica de sanduíches usando uma função com ingrediente.$q$, code = $q$função sanduiche(recheio):
    devolva "pão + " + recheio + " + pão"

mostre sanduiche("queijo")$q$, prompt = $q$O que aparece?$q$,
  options = ARRAY[$q$pão + queijo + pão$q$, $q$queijo$q$, $q$pão + recheio + pão$q$], correct = 0, explanations = ARRAY[$q$Mandou bem! O **recheio** vira **queijo** dentro da função.$q$, $q$O queijo vem no meio, com pão nos dois lados.$q$, $q$A palavra recheio é substituída pelo valor que passamos: queijo.$q$]
 WHERE course_id = 6 AND position = 6;
UPDATE lessons SET intro = $q$Uma **lista** é como um trem: cada vagão guarda um valor. A primeira posição é a **0**.$q$, code = $q$frutas = ["maçã", "uva", "pera"]$q$, prompt = $q$Em que posição está a maçã?$q$,
  options = ARRAY[$q$1$q$, $q$3$q$, $q$0$q$], correct = 2, explanations = ARRAY[$q$A posição 1 é a uva. Lembre: a contagem começa no zero.$q$, $q$A lista só tem as posições 0, 1 e 2.$q$, $q$Isso! Contamos a partir do **0**, então a maçã está na posição 0.$q$]
 WHERE course_id = 7 AND position = 1;
UPDATE lessons SET intro = $q$Para montar uma lista, colocamos os valores entre colchetes, separados por vírgula.$q$, code = $q$cores = ["azul", "verde"]$q$, prompt = $q$Quantos itens tem a lista cores?$q$,
  options = ARRAY[$q$3$q$, $q$2$q$, $q$1$q$], correct = 1, explanations = ARRAY[$q$Só aparecem dois valores, não três.$q$, $q$Acertou! Tem **azul** e **verde**: 2 itens.$q$, $q$Conte de novo: tem mais de um valor entre os colchetes.$q$]
 WHERE course_id = 7 AND position = 2;
UPDATE lessons SET intro = $q$Para pegar um item, usamos a posição entre colchetes.$q$, code = $q$frutas = ["maçã", "uva", "pera"]
mostre frutas[1]$q$, prompt = $q$O que aparece?$q$,
  options = ARRAY[$q$uva$q$, $q$maçã$q$, $q$pera$q$], correct = 0, explanations = ARRAY[$q$Isso! A posição **1** é a segunda: **uva**.$q$, $q$A maçã está na posição 0, não na 1.$q$, $q$A pera está na posição 2.$q$]
 WHERE course_id = 7 AND position = 3;
UPDATE lessons SET intro = $q$Dá para colocar e tirar itens de uma lista.$q$, code = $q$números = [1, 2]
adicione 3 em números
remova 1 de números$q$, prompt = $q$Como fica a lista no final?$q$,
  options = ARRAY[$q$[1, 2, 3]$q$, $q$[3]$q$, $q$[2, 3]$q$], correct = 2, explanations = ARRAY[$q$Esse seria o resultado antes de remover o 1.$q$, $q$O 2 continua na lista, só o 1 foi removido.$q$, $q$Acertou! Entrou o 3 e saiu o 1: sobram **2 e 3**.$q$]
 WHERE course_id = 7 AND position = 4;
UPDATE lessons SET intro = $q$Com um loop, dá para passear por todos os itens da lista.$q$, code = $q$para cada fruta em ["maçã", "uva"]:
    mostre fruta$q$, prompt = $q$O que aparece?$q$,
  options = ARRAY[$q$fruta, fruta$q$, $q$maçã e depois uva$q$, $q$Só maçã$q$], correct = 1, explanations = ARRAY[$q$**fruta** é o nome que muda a cada volta e mostra o valor do item.$q$, $q$Isso! A cada volta, **fruta** vira um item da lista.$q$, $q$O loop passa por **todos** os itens, não só pelo primeiro.$q$]
 WHERE course_id = 7 AND position = 5;
UPDATE lessons SET intro = $q$Hora de montar a lista de compras e contar os itens.$q$, code = $q$compras = ["leite", "pão"]
adicione "ovo" em compras
mostre tamanho(compras)$q$, prompt = $q$O que aparece?$q$,
  options = ARRAY[$q$3$q$, $q$2$q$, $q$ovo$q$], correct = 0, explanations = ARRAY[$q$Acertou! A lista tinha 2 itens e entrou mais 1: **3**.$q$, $q$Esse era o tamanho antes de adicionar o ovo.$q$, $q$O **tamanho** mostra quantos itens tem, não qual é o último.$q$]
 WHERE course_id = 7 AND position = 6;
UPDATE lessons SET intro = $q$Vamos criar um jogo de adivinhar um número secreto. Todo projeto começa com um plano!$q$, code = NULL, prompt = $q$Qual é a primeira coisa a fazer?$q$,
  options = ARRAY[$q$Escolher a cor do computador$q$, $q$Pedir o nome do vizinho$q$, $q$Planejar as regras do jogo$q$], correct = 2, explanations = ARRAY[$q$A cor do computador não ajuda a montar o jogo.$q$, $q$O nome do vizinho não faz parte do jogo.$q$, $q$Isso! Primeiro pensamos nas **regras**: o que o jogador faz e quando ele ganha.$q$]
 WHERE course_id = 8 AND position = 1;
UPDATE lessons SET intro = $q$Para o computador escolher um número secreto, usamos o **sorteie**.$q$, code = $q$secreto = sorteie(1, 10)$q$, prompt = $q$O que essa linha faz?$q$,
  options = ARRAY[$q$Apaga o número$q$, $q$Guarda um número sorteado de 1 a 10$q$, $q$Mostra o número 10$q$], correct = 1, explanations = ARRAY[$q$Ela cria um valor, não apaga.$q$, $q$Acertou! A variável **secreto** guarda um número de 1 a 10 escolhido ao acaso.$q$, $q$Ela não mostra nada na tela. Só guarda um valor.$q$]
 WHERE course_id = 8 AND position = 2;
UPDATE lessons SET intro = $q$Depois de cada palpite, o jogo dá uma dica: o número secreto é maior ou menor?$q$, code = $q$se palpite > secreto:
    mostre "Menor!"
senão se palpite < secreto:
    mostre "Maior!"$q$, prompt = $q$O secreto é 7 e o palpite é 4. O que aparece?$q$,
  options = ARRAY[$q$Maior!$q$, $q$Menor!$q$, $q$Acertou!$q$], correct = 0, explanations = ARRAY[$q$Isso! 4 é menor que 7, então o jogo diz **Maior!**: o número secreto é maior.$q$, $q$Esse aparece quando o palpite é maior que o secreto. Aqui 4 < 7.$q$, $q$Esse código não tem a mensagem de acerto, e 4 não é 7.$q$]
 WHERE course_id = 8 AND position = 3;
UPDATE lessons SET intro = $q$Vamos contar as tentativas para saber quantos palpites a pessoa precisou.$q$, code = $q$tentativas = 0
repita:
    tentativas = tentativas + 1$q$, prompt = $q$Para que serve a variável tentativas?$q$,
  options = ARRAY[$q$Guardar o número secreto$q$, $q$Mudar a cor da tela$q$, $q$Contar quantos palpites foram dados$q$], correct = 2, explanations = ARRAY[$q$Quem guarda o número secreto é a variável **secreto**.$q$, $q$Ela só guarda um número e não mexe na tela.$q$, $q$Acertou! A cada volta somamos 1, então ela conta os palpites.$q$]
 WHERE course_id = 8 AND position = 4;
UPDATE lessons SET intro = $q$Quase pronto! O jogo precisa terminar quando a pessoa acertar.$q$, code = NULL, prompt = $q$O que faz o jogo terminar quando acertar?$q$,
  options = ARRAY[$q$Uma lista$q$, $q$Uma condição que para o loop$q$, $q$Um bug$q$], correct = 1, explanations = ARRAY[$q$Uma lista guarda valores, mas não para o loop.$q$, $q$Mandou bem! Uma **condição** (palpite == secreto) para o loop e o jogo acaba.$q$, $q$Um bug seria um erro. Queremos algo planejado!$q$]
 WHERE course_id = 8 AND position = 5;
UPDATE lessons SET intro = $q$Páginas da web são escritas em **HTML**, usando **tags** como <h1> e <p>.$q$, code = NULL, prompt = $q$Para que serve o HTML?$q$,
  options = ARRAY[$q$Fazer contas de matemática$q$, $q$Tocar música$q$, $q$Montar a estrutura de uma página$q$], correct = 2, explanations = ARRAY[$q$Para contas usamos linguagens de programação, não o HTML.$q$, $q$Tocar música não é o trabalho do HTML.$q$, $q$Isso! HTML dá a **estrutura** da página: títulos, textos, imagens e links.$q$]
 WHERE course_id = 9 AND position = 1;
UPDATE lessons SET intro = $q$Uma tag tem abertura e fechamento. O que está no meio aparece na página.$q$, code = $q$<h1>Oi!</h1>$q$, prompt = $q$O que aparece na tela?$q$,
  options = ARRAY[$q$Nada$q$, $q$Oi! em letras grandes$q$, $q$<h1>Oi!</h1> escrito igualzinho$q$], correct = 1, explanations = ARRAY[$q$O texto no meio da tag aparece na tela.$q$, $q$Acertou! A tag **h1** faz um título grande e o navegador não mostra a tag.$q$, $q$O navegador entende a tag e não a mostra na tela.$q$]
 WHERE course_id = 9 AND position = 2;
UPDATE lessons SET intro = $q$**h1** é um título. **p** é um parágrafo de texto.$q$, code = $q$<h1>Meu site</h1>
<p>Bem-vindo!</p>$q$, prompt = $q$Qual tag cria o parágrafo?$q$,
  options = ARRAY[$q$<p>$q$, $q$<h1>$q$, $q$</h1>$q$], correct = 0, explanations = ARRAY[$q$Isso! A letra **p** vem de *paragraph*, parágrafo em inglês.$q$, $q$A tag <h1> cria o título.$q$, $q$</h1> só fecha o título.$q$]
 WHERE course_id = 9 AND position = 3;
UPDATE lessons SET intro = $q$Listas usam **ul** para a lista e **li** para cada item.$q$, code = $q$<ul>
  <li>Maçã</li>
  <li>Uva</li>
</ul>$q$, prompt = $q$Quantos itens a lista tem?$q$,
  options = ARRAY[$q$1$q$, $q$4$q$, $q$2$q$], correct = 2, explanations = ARRAY[$q$Conte as tags <li>: tem mais de uma.$q$, $q$Cada item tem uma tag de abertura e outra de fechamento, mas isso é um item só.$q$, $q$Acertou! Cada **li** é um item: Maçã e Uva.$q$]
 WHERE course_id = 9 AND position = 4;
UPDATE lessons SET intro = $q$Links usam a tag **a**, com o endereço no **href**.$q$, code = $q$<a href="https://exemplo.com">Clique</a>$q$, prompt = $q$O que essa tag faz?$q$,
  options = ARRAY[$q$Cria uma lista$q$, $q$Cria um link$q$, $q$Mostra uma imagem$q$], correct = 1, explanations = ARRAY[$q$Listas usam <ul> e <li>.$q$, $q$Isso! A tag **a** cria um link para o endereço do **href**.$q$, $q$Imagens usam outra tag, a <img>.$q$]
 WHERE course_id = 9 AND position = 5;
UPDATE lessons SET intro = $q$Com **style** mudamos as cores e o jeito das coisas na página.$q$, code = $q$<p style="color: red">Oi</p>$q$, prompt = $q$De que cor fica o texto?$q$,
  options = ARRAY[$q$Vermelho$q$, $q$Azul$q$, $q$Verde$q$], correct = 0, explanations = ARRAY[$q$Acertou! **color: red** quer dizer vermelho em inglês.$q$, $q$Leia o style: *red* é uma cor diferente de azul.$q$, $q$Leia o style: *red* é uma cor diferente de verde.$q$]
 WHERE course_id = 9 AND position = 6;
UPDATE lessons SET intro = $q$Vamos juntar tudo e montar uma página inteira.$q$, code = $q$<h1>Meu site</h1>
<p>Oi!</p>
<ul>
  <li>A</li>
</ul>$q$, prompt = $q$Qual é o título da página (a tag h1)?$q$,
  options = ARRAY[$q$Oi!$q$, $q$A$q$, $q$Meu site$q$], correct = 2, explanations = ARRAY[$q$“Oi!” está dentro de um parágrafo (p), não do título.$q$, $q$“A” é um item da lista.$q$, $q$Isso! O texto dentro do **h1** é o título: **Meu site**.$q$]
 WHERE course_id = 9 AND position = 7;
UPDATE lessons SET intro = $q$Último desafio: seu site precisa chegar ao mundo todo!$q$, code = NULL, prompt = $q$Depois de escrever o HTML, como outras pessoas veem seu site?$q$,
  options = ARRAY[$q$Desligando o computador$q$, $q$Publicando o site na internet$q$, $q$Imprimindo a tela$q$], correct = 1, explanations = ARRAY[$q$Desligar o computador tira o site do ar!$q$, $q$Mandou bem! Ao **publicar** o site na internet, qualquer pessoa pode abrir.$q$, $q$Imprimir não coloca o site na internet.$q$]
 WHERE course_id = 9 AND position = 8;


-- Estrelas da usuária de demonstração (lições que ela já fez; uma delas com 2 estrelas)
INSERT INTO lesson_progress (user_id, course_id, position, stars)
SELECT e.user_id, e.course_id, p, 3 FROM enrollments e, LATERAL generate_series(1, e.lessons_done) p;
UPDATE lesson_progress SET stars = 2 WHERE user_id = 1 AND course_id = 3 AND position = 2;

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
