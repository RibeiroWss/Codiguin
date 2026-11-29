# Codiguin

React + Vite + Tailwind CSS · Node.js + Express · PostgreSQL

## 1. Banco de dados
```bash
createdb codiguin
cd backend
cp .env.example .env        # ajuste usuário/senha do Postgres
export DATABASE_URL=postgresql://postgres:postgres@localhost:5432/codiguin
npm install
npm run db:setup            # cria tabelas e dados de exemplo
```

## 2. API (porta 3333)
```bash
cd backend && npm run dev
```

## 3. Front-end (porta 5173)
```bash
cd frontend && npm install && npm run dev
```
O Vite faz proxy de `/api` para `localhost:3333`.

Defina `JWT_SECRET` no `.env`. Todas as rotas, exceto `/api/auth/start` e `/api/auth/guest`, exigem `Authorization: Bearer <token>`.

## Endpoints
| Método | Rota | O que faz |
|---|---|---|
| POST | `/api/auth/start` | Cadastra (apelido + avatar). O servidor gera a senha (3 primeiras letras do apelido + 5 números aleatórios, ex.: `let48213`) e a devolve uma única vez |
| POST | `/api/auth/login` | Entra com apelido + senha (limite de 8 tentativas por 15 min) |
| POST | `/api/auth/guest` | Entra como visitante (perfil apagado ao sair) |
| POST | `/api/auth/logout` | Sai (apaga o perfil, se for visitante) |
| GET | `/api/dashboard` | Dados de todo o painel |
| GET | `/api/courses?tab=in_progress\|recommended\|completed` | Cursos de cada aba |
| GET | `/api/catalog` | Todos os cursos (Meus Cursos e Explorar) |
| GET | `/api/courses/:id` | Página do curso: trilha de fases com estrelas, placar, recompensa e, se bloqueado, o que falta |
| GET | `/api/courses/:id/lessons/:pos` | Abre uma lição (texto, código, pergunta, alternativas, vidas). Só libera até a próxima lição não feita |
| POST | `/api/courses/:id/lessons/:pos/answer` | Responde `{ answer: 0\|1\|2 }`. Erro tira meia vida; acerto conclui (+20 XP na primeira vez), dá estrelas e devolve o texto do Codiguin IA |
| GET | `/api/notifications` | Sininho (sequência, desafio da semana, troféu novo, cursos liberados) |
| POST | `/api/notifications/read` | Marca tudo como lido |
| POST | `/api/activity/ping` | O site avisa a cada 15 s que a criança está ativa; soma o tempo real do dia |
| GET | `/api/shop` | Loja: saldo, nível e itens (avatares e troféus) |
| POST | `/api/shop/:id/buy` | Compra com XP (402 sem saldo, 409 se já tem) |
| POST | `/api/shop/:id/equip` | Equipa um avatar que você já tem |
| POST | `/api/challenges/:id/answer` | Responde o desafio da semana (vale XP uma vez por semana) |

## Regras do jogo
- **Nível** = 1 + XP / 150 (cada lição vale 20 XP; o desafio da semana tem o XP da tabela `challenges`).
- **Vidas**: 3 por lição, cada erro tira meia vida. Sem vidas, a lição recomeça com as vidas cheias.
- **Estrelas** por lição: 0 erros = 3, 1 ou 2 erros = 2, 3 ou mais = 1 (fica a melhor tentativa).
- **Cursos médios** liberam com nível 3 + 2 cursos fáceis concluídos.
- **Cursos difíceis** liberam com nível 10 + 3 cursos médios concluídos.
- Os troféus são concedidos sozinhos pela coluna `rule` (streak:7, course:4, level:10...).
- As regras ficam na tabela `difficulty_rules` (dá para mudar sem mexer no código).

**Regra da Loja:** o nível usa o XP total; o saldo para gastar é `xp - xp_spent`. Por isso comprar itens nunca faz a criança perder nível.


**Tempo na plataforma:** conta o tempo real em que a criança está com o site aberto e mexendo na tela (parada por mais de 1 minuto ou em outra aba não conta). Concluir uma lição não soma mais a duração estimada dela.
