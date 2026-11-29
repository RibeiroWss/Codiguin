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

## Codiguin IA (grátis, opcional)
Sem configurar nada, o site usa os textos prontos do banco. Para ligar a IA (feedback das lições + chat em tempo real), escolha **um** provedor no `backend/.env`:

**Opção 1: Ollama (100% grátis, roda no seu computador, nada sai da máquina)**
1. Instale em https://ollama.com e, no terminal: `ollama pull gemma3:4b`
2. No `.env`: `AI_PROVIDER=ollama`
3. Reinicie o back-end. (Qualquer modelo serve: troque com `AI_MODEL=nome`.)

**Opção 2: Groq (grátis na nuvem, bem rápido)**
1. Crie uma chave em https://console.groq.com
2. No `.env`: `AI_PROVIDER=groq` e `AI_API_KEY=sua_chave` (o modelo padrão pode mudar; veja a lista na conta e use `AI_MODEL`).

Também funcionam `openrouter` (modelos com final `:free`) e `anthropic` (pago).
Não use a camada grátis do Gemini: os termos do Google proíbem serviços voltados a menores de 18 anos.

O chat usa `POST /api/chat` (resposta em tempo real por SSE), com limite de 15 mensagens por minuto por usuário, filtro simples contra telefone/e-mail/CPF, e a IA nunca recebe a alternativa certa da lição. Nada do que a criança digita é guardado no servidor.

## Já tenho o banco criado
No pgAdmin (Query Tool), rode `database/update_v2.sql` (se ainda não rodou) depois `database/update_v3.sql` (Loja: coluna `xp_spent`, tabelas e itens) e por fim `database/update_v4.sql` (tempo real na plataforma: coluna `seconds`). Ambos só acrescentam o que falta e podem ser executados mais de uma vez. Depois reinicie o back-end e o front-end e atualize o navegador com Ctrl+Shift+R.

**Regra da Loja:** o nível usa o XP total; o saldo para gastar é `xp - xp_spent`. Por isso comprar itens nunca faz a criança perder nível.


**Tempo na plataforma:** conta o tempo real em que a criança está com o site aberto e mexendo na tela (parada por mais de 1 minuto ou em outra aba não conta). Concluir uma lição não soma mais a duração estimada dela.

## Hospedar no Vercel (com banco grátis na Neon)
1. **Banco:** crie uma conta em https://neon.tech, crie um projeto e copie o link de conexão **Pooled** (começa com `postgresql://` e tem `-pooler` no endereço). No **SQL Editor** da Neon, cole e rode, nesta ordem: `schema.sql`, `seed.sql`, `update_v2.sql`, `update_v3.sql`, `update_v4.sql`, `update_v5.sql`, `update_v6.sql`.
2. **GitHub:** suba a pasta `codiguin` inteira para um repositório. O `.gitignore` já impede que o `backend/.env` (com suas senhas) vá junto.
3. **Vercel:** em https://vercel.com, *Add New > Project*, importe o repositório e deixe a pasta raiz como está (o `vercel.json` já diz como montar tudo).
4. **Variáveis de ambiente** (Settings > Environment Variables):
   - `DATABASE_URL` = o link da Neon
   - `JWT_SECRET` = uma frase longa e secreta, diferente da do seu computador
   - IA (opcional): `AI_PROVIDER=groq` e `AI_API_KEY=sua_chave` (o Ollama não funciona no Vercel, porque roda só no seu computador)
5. Clique em **Deploy**. Depois de mudar variáveis, use *Redeploy*.

Como funciona: o site (pasta `frontend`) vira arquivos estáticos, e a API Express roda como função em `api/index.js`. No computador continua tudo igual (`npm run dev` no backend e no frontend).
