<p align="center">
  <img src="frontend/public/favicon.svg" alt="Codiguin" width="96" />
</p>

<h1 align="center">Codiguin</h1>

<p align="center">
  Plataforma gamificada para ensinar lógica de programação a crianças e adolescentes de 8 a 14 anos.<br/>
  Projeto de TCC.
</p>

<p align="center">
  <img alt="React" src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white" />
  <img alt="Vite" src="https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white" />
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white" />
  <img alt="Node.js" src="https://img.shields.io/badge/Node.js-Express-339933?logo=node.js&logoColor=white" />
  <img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-Neon-4169E1?logo=postgresql&logoColor=white" />
  <img alt="Vercel" src="https://img.shields.io/badge/Deploy-Vercel-000000?logo=vercel&logoColor=white" />
</p>

---

## Sumário

- [Sobre](#sobre)
- [Funcionalidades](#funcionalidades)
- [Tecnologias](#tecnologias)
- [Estrutura de pastas](#estrutura-de-pastas)
- [Como rodar localmente](#como-rodar-localmente)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Codiguin IA (opcional)](#codiguin-ia-opcional)
- [Deploy no Vercel com Neon](#deploy-no-vercel-com-neon)
- [API](#api)
- [Responsáveis](#responsáveis)

## Sobre

O **Codiguin** é um site em que a criança aprende lógica de programação em trilhas curtas, com lições interativas, vidas, estrelas, XP, níveis, troféus e uma loja de avatares. Um robozinho, o Codiguin, explica cada resposta e pode conversar com a criança por meio de uma IA opcional, sempre com regras de segurança voltadas ao público infantil. Você pode encontrar o Codiguin em: https://codiguin-omega.vercel.app/#/

## Funcionalidades

- **Cadastro simples e seguro para crianças:** só apelido e avatar. O sistema gera a senha e não pede e-mail nem dados pessoais. Também há o modo visitante, que apaga o perfil ao sair.
- **Cursos em trilhas** de dificuldade fácil, média e difícil, que vão sendo liberados conforme o nível e os cursos concluídos.
- **Lições interativas** com explicação, exemplo de código, pergunta de múltipla escolha, vidas e estrelas.
- **Gamificação:** XP, níveis, sequência de dias, desafio da semana, troféus automáticos e notificações.
- **Loja** de avatares e troféus comprados com XP, sem perder nível.
- **Painel, Progresso e Meu perfil** com tempo real de estudo, atividade recente e conquistas.
- **Codiguin IA (opcional):** feedback das lições e chat em tempo real, com filtro de dados pessoais e sem entregar respostas.
- **Site responsivo**, com menu em gaveta no celular, animações e confete nas recompensas.

## Tecnologias

| Camada | Tecnologias |
|---|---|
| Front-end | React 18, Vite 5, Tailwind CSS 3, lucide-react, canvas-confetti |
| Back-end | Node.js, Express 4, jsonwebtoken, pg |
| Banco de dados | PostgreSQL (local ou [Neon](https://neon.tech)) |
| Hospedagem | [Vercel](https://vercel.com) (site estático + função serverless para a API) |

## Estrutura de pastas

```
.
├── api/
│   └── index.js          # Função do Vercel: encaminha /api/* para o Express
├── backend/
│   ├── .env.example      # Modelo das variáveis de ambiente
│   └── src/
│       ├── server.js     # Rotas da API
│       ├── auth.js       # Cadastro, login e token JWT
│       ├── ai.js         # Codiguin IA (provedores opcionais)
│       ├── guard.js      # Filtro de segurança do chat
│       ├── levels.js     # Cálculo de nível
│       └── db.js         # Conexão com o PostgreSQL
├── database/
│   ├── schema.sql        # Criação das tabelas
│   ├── seed.sql          # Cursos, lições e dados de exemplo
│   ├── update_v2..v6.sql # Atualizações para bancos já criados
│   └── demo_walisson.sql # Opcional: completa um perfil para apresentação
├── frontend/
│   ├── public/           # Ícones do site
│   └── src/              # Páginas, componentes e estilos React
├── .github/CODEOWNERS    # Responsáveis pelo repositório
├── package.json          # Dependências da API usadas no Vercel
└── vercel.json           # Configuração do build no Vercel
```

## Como rodar localmente

**Pré-requisitos:** Node.js 18 ou mais recente e PostgreSQL 14 ou mais recente.

### 1. Banco de dados

```bash
createdb codiguin
cd backend
cp .env.example .env        # ajuste DATABASE_URL e JWT_SECRET
npm install
export DATABASE_URL=postgresql://postgres:postgres@localhost:5432/codiguin
npm run db:setup            # cria as tabelas e os dados de exemplo
```

Depois rode, na ordem, os arquivos `database/update_v2.sql` a `database/update_v6.sql` (pelo `psql` ou pelo pgAdmin). Eles só acrescentam o que falta e podem ser executados mais de uma vez. Quem já tem o banco criado só precisa rodar os updates que faltam.

### 2. API (porta 3333)

```bash
cd backend
npm run dev
```

### 3. Front-end (porta 5173)

```bash
cd frontend
npm install
npm run dev
```

Abra http://localhost:5173. O Vite encaminha as chamadas de `/api` para `localhost:3333`.

## Variáveis de ambiente

Copie `backend/.env.example` para `backend/.env`. O arquivo `.env` está no `.gitignore` e **nunca** deve ir para o GitHub.

| Variável | Obrigatória | Descrição |
|---|---|---|
| `DATABASE_URL` | Sim | Link de conexão do PostgreSQL. Na Neon, use o link **Pooled** (tem `-pooler` no endereço). |
| `JWT_SECRET` | Sim | Frase longa e secreta usada para assinar os logins. Use uma diferente em produção. |
| `PORT` | Não | Porta da API no computador (padrão `3333`). |
| `AI_PROVIDER` | Não | `ollama`, `groq`, `openrouter` ou `anthropic`. Sem ela, a IA fica desligada. |
| `AI_API_KEY` | Não | Chave do provedor de IA (não é usada pelo Ollama). |
| `AI_MODEL` | Não | Troca o modelo padrão do provedor. |
| `AI_BASE_URL` | Não | Endereço alternativo do provedor (ex.: Ollama em outra máquina). |

## Codiguin IA (opcional)

Sem configurar nada, o site usa os textos prontos do banco. Para ligar a IA (feedback das lições e chat em tempo real), escolha **um** provedor no `backend/.env`:

- **Ollama** (grátis, roda no computador e nada sai da máquina): instale em https://ollama.com, rode `ollama pull gemma3:4b` e defina `AI_PROVIDER=ollama`.
- **Groq** (grátis na nuvem): crie uma chave em https://console.groq.com e defina `AI_PROVIDER=groq` e `AI_API_KEY=sua_chave`.
- Também funcionam `openrouter` (modelos com final `:free`) e `anthropic` (pago).

Não use a camada grátis do Gemini: os termos do Google proíbem serviços voltados a menores de 18 anos.

O chat usa `POST /api/chat` (resposta em tempo real por SSE), com limite de 15 mensagens por minuto por usuário e filtro contra telefone, e-mail e CPF. A IA nunca recebe a alternativa certa da lição, e nada do que a criança digita é guardado no servidor.

## Deploy no Vercel com Neon

1. **Banco:** crie um projeto em https://neon.tech e copie o link de conexão **Pooled**. No **SQL Editor**, rode nesta ordem: `schema.sql`, `seed.sql`, `update_v2.sql`, `update_v3.sql`, `update_v4.sql`, `update_v5.sql` e `update_v6.sql`.
2. **Vercel:** em *Add New > Project*, importe este repositório e mantenha a pasta raiz. O `vercel.json` já define a instalação, o build (`frontend/dist`) e o redirecionamento de `/api/*` para a função `api/index.js`.
3. **Variáveis de ambiente** (*Settings > Environment Variables*): `DATABASE_URL`, `JWT_SECRET` e, se quiser a IA, `AI_PROVIDER` e `AI_API_KEY` (o Ollama não funciona no Vercel).
4. Clique em **Deploy**. Depois de mudar variáveis, use *Redeploy*.
5. Para conferir, abra `/api/health` no site publicado: ele mostra se o banco está conectado e se as variáveis estão definidas.

## API

Todas as rotas, exceto as de cadastro, login e visitante, exigem o cabeçalho `Authorization: Bearer <token>`.

### Endpoints principais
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

### Regras do jogo
- **Nível** = 1 + XP / 150 (cada lição vale 20 XP; o desafio da semana tem o XP da tabela `challenges`).
- **Vidas**: 3 por lição, cada erro tira meia vida. Sem vidas, a lição recomeça com as vidas cheias.
- **Estrelas** por lição: 0 erros = 3, 1 ou 2 erros = 2, 3 ou mais = 1 (fica a melhor tentativa).
- **Cursos médios** liberam com nível 3 + 2 cursos fáceis concluídos.
- **Cursos difíceis** liberam com nível 10 + 3 cursos médios concluídos.
- Os troféus são concedidos sozinhos pela coluna `rule` (streak:7, course:4, level:10...).
- As regras ficam na tabela `difficulty_rules` (dá para mudar sem mexer no código).

**Regra da Loja:** o nível usa o XP total, e o saldo para gastar é `xp - xp_spent`. Por isso comprar itens nunca faz a criança perder nível.

**Tempo na plataforma:** conta o tempo real em que a criança está com o site aberto e mexendo na tela. Ficar parada por mais de 1 minuto ou em outra aba não conta.

## Responsáveis

| | Responsável | GitHub |
|---|---|---|
| <img src="https://github.com/RibeiroWss.png" width="48" alt="RibeiroWss" /> | Autoria e manutenção | [@RibeiroWss](https://github.com/RibeiroWss) |
| <img src="https://github.com/leticia2222.png" width="48" alt="leticia2222" /> | Autoria e manutenção | [@leticia2222](https://github.com/leticia2222) |

Os dois são os responsáveis pelo repositório e revisam as mudanças (veja [`.github/CODEOWNERS`](.github/CODEOWNERS)). Dúvidas e sugestões podem ser enviadas pelas [Issues](https://github.com/RibeiroWss/Codiguin/issues).

---

<p align="center">Feito com carinho para o TCC.</p>
