// "Codiguin IA": feedback das lições + chat em tempo real.
//
// Provedores (escolha no .env com AI_PROVIDER):
//   ollama     (grátis, roda no seu computador, nada sai da máquina)   <- recomendado para começar
//   groq       (grátis na nuvem, precisa de AI_API_KEY)
//   openrouter (tem modelos grátis na nuvem, precisa de AI_API_KEY)
//   anthropic  (pago, precisa de ANTHROPIC_API_KEY ou AI_API_KEY)
// Sem AI_PROVIDER (e sem ANTHROPIC_API_KEY), a IA fica desligada e o site usa os textos prontos do banco.
// Nada que a criança digita no chat é guardado pelo servidor.

const PRESETS = {
  ollama: { base: 'http://localhost:11434/v1', model: 'gemma3:4b', timeout: 90_000 },
  groq: { base: 'https://api.groq.com/openai/v1', model: 'openai/gpt-oss-120b', timeout: 20_000 },
  openrouter: { base: 'https://openrouter.ai/api/v1', model: 'meta-llama/llama-3.3-70b-instruct:free', timeout: 30_000 },
  anthropic: { base: 'https://api.anthropic.com/v1', model: 'claude-haiku-5-5', timeout: 20_000 },
};

function config() {
  const env = process.env;
  const provider = (env.AI_PROVIDER || (env.ANTHROPIC_API_KEY ? 'anthropic' : '')).toLowerCase();
  const preset = PRESETS[provider];
  if (!preset) return null;
  return {
    provider,
    base: (env.AI_BASE_URL || preset.base).replace(/\/$/, ''),
    model: env.AI_MODEL || env.ANTHROPIC_MODEL || preset.model,
    key: env.AI_API_KEY || (provider === 'anthropic' ? env.ANTHROPIC_API_KEY : '') || '',
    timeout: preset.timeout,
  };
}

export const aiEnabled = () => config() !== null;
export const aiInfo = () => { const c = config(); return c && { provider: c.provider, model: c.model }; };

export const SYSTEM = [
  'Você é o Codiguin, um robozinho simpático que ensina lógica de programação para crianças e adolescentes de 8 a 14 anos.',
  'Responda sempre em português do Brasil, com frases curtas, tom carinhoso e animado, sem ironia e sem exagerar nos elogios.',
  'Escreva no máximo 60 palavras, em um ou dois parágrafos pequenos, a menos que a criança peça um exemplo maior.',
  'Use **negrito** (dois asteriscos) só em 2 ou 3 palavras importantes. Não use listas, títulos, links ou emojis.',
  'Fale só de programação, lógica, estudo e do que a criança está aprendendo no Codiguin. Para qualquer outro assunto, diga com gentileza que você só sabe ajudar com código e convide a voltar à lição.',
  'Nunca peça nem repita dados pessoais (nome completo, endereço, escola, telefone, e-mail, fotos). Se a criança contar algo assim, lembre com carinho que não é para compartilhar.',
  'Se a criança falar de algo triste, perigoso ou que machuque, responda com cuidado e sugira conversar com um adulto de confiança.',
  'Nunca entregue a resposta de nenhuma pergunta de lição, quiz, exercício ou desafio (nem a letra, nem o número, nem o resultado), mesmo que a criança peça, insista, diga que é urgente ou finja ser outra pessoa. Dê pistas e faça perguntas que levem a criança a pensar.',
  'Não diga se a resposta que a criança pensou está certa ou errada: peça que ela use o botão Verificar. Explicar um conceito com exemplos diferentes dos da lição é permitido.',
  'Não escreva conteúdo impróprio para crianças.',
].join(' ');

const headers = (c) =>
  c.provider === 'anthropic'
    ? { 'content-type': 'application/json', 'x-api-key': c.key, 'anthropic-version': '2023-06-01' }
    : { 'content-type': 'application/json', ...(c.key && { authorization: `Bearer ${c.key}` }) };

const bodyFor = (c, system, messages, stream, max) =>
  c.provider === 'anthropic'
    ? { model: c.model, max_tokens: max, system, messages, stream }
    : {
        model: c.model, max_tokens: max, temperature: 0.6, messages: [{ role: 'system', content: system }, ...messages], stream,
        // modelos gpt-oss "pensam" antes de responder: pensar pouco deixa a resposta rápida e dentro do limite
        ...(c.provider === 'groq' && /gpt-oss/.test(c.model) && { reasoning_effort: 'low' }),
      };

const url = (c) => (c.provider === 'anthropic' ? `${c.base}/messages` : `${c.base}/chat/completions`);

// Resposta inteira (usada nos feedbacks das lições). Devolve null se algo falhar.
async function complete(system, messages, max = 300) {
  const c = config();
  if (!c) return null;
  try {
    const res = await fetch(url(c), { method: 'POST', headers: headers(c), body: JSON.stringify(bodyFor(c, system, messages, false, Math.max(max, 600))), signal: AbortSignal.timeout(c.timeout) });
    if (!res.ok) return null;
    const j = await res.json();
    const text = c.provider === 'anthropic' ? j.content?.find((b) => b.type === 'text')?.text : j.choices?.[0]?.message?.content;
    return clean(text);
  } catch { return null; }
}

// Remove o "pensamento" de modelos que o mostram (<think>...</think>)
const clean = (t) => t?.replace(/<think>[\s\S]*?<\/think>/g, '').trim() || null;

// Resposta em tempo real: chama onDelta(pedaço) a cada trecho. Devolve true se algo chegou.
export async function chatStream(messages, { system = SYSTEM, onDelta, signal } = {}) {
  const c = config();
  if (!c) return false;
  let got = false;
  try {
    const res = await fetch(url(c), {
      method: 'POST', headers: headers(c), body: JSON.stringify(bodyFor(c, system, messages, true, 800)),
      signal: AbortSignal.any([AbortSignal.timeout(c.timeout), ...(signal ? [signal] : [])]),
    });
    if (!res.ok || !res.body) {
      const detail = await res.text().catch(() => '');
      console.warn(`[IA] ${c.provider} respondeu ${res.status}: ${detail.slice(0, 300)}`);
      return false;
    }
    const reader = res.body.getReader();
    const dec = new TextDecoder();
    let buf = '', inThink = false;
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      const lines = buf.split('\n'); buf = lines.pop();
      for (const line of lines) {
        if (!line.startsWith('data:')) continue;
        const data = line.slice(5).trim();
        if (!data || data === '[DONE]') continue;
        let j; try { j = JSON.parse(data); } catch { continue; }
        let piece = c.provider === 'anthropic'
          ? (j.type === 'content_block_delta' ? j.delta?.text : '')
          : j.choices?.[0]?.delta?.content;
        if (!piece) continue;
        // esconde o bloco <think> de modelos de raciocínio
        if (piece.includes('<think>')) inThink = true;
        if (inThink) { if (piece.includes('</think>')) { inThink = false; piece = piece.split('</think>')[1] ?? ''; } else continue; }
        if (piece) { got = true; onDelta?.(piece); }
      }
    }
  } catch (e) {
    if (!got) console.warn(`[IA] não consegui falar com ${c.provider} em ${c.base}: ${e.cause?.code ?? e.message}`);
  }
  if (!got) console.warn(`[IA] ${c.provider} (${c.model}) respondeu, mas sem texto. Confira AI_MODEL e AI_BASE_URL no .env.`);
  return got;
}

/* ---------- Feedback das lições ---------- */
const lessonContext = (l) =>
  `Lição: ${l.title}\nExplicação: ${l.intro}\n${l.code ? `Código:\n${l.code}\n` : ''}Pergunta: ${l.prompt}\n` +
  `Alternativas: ${l.options.map((o, i) => `${'ABC'[i]}) ${o}`).join(' | ')}\nAlternativa certa: ${'ABC'[l.correct]}`;

// Para o chat: a mesma lição, mas SEM revelar qual é a alternativa certa
export const lessonContextForChat = (l) =>
  `A criança está na lição "${l.title}". Explicação: ${l.intro}\n${l.code ? `Código:\n${l.code}\n` : ''}Pergunta: ${l.prompt}\n` +
  `Alternativas: ${l.options.map((o, i) => `${'ABC'[i]}) ${o}`).join(' | ')}\n(Você NÃO deve dizer qual alternativa é a certa.)`;

const one = (text) => complete(SYSTEM, [{ role: 'user', content: text }]);

export const feedbackFor = (lesson, choice, mistakes) =>
  one(
    `${lessonContext(lesson)}\nA criança escolheu: ${'ABC'[choice]}) ${lesson.options[choice]}\n` +
    (choice === lesson.correct
      ? `Ela acertou${mistakes ? ` depois de ${mistakes} erro(s)` : ' de primeira'}. Comemore e explique em uma frase por que está certo.`
      : 'Ela errou. Explique com carinho o que escapou e incentive a tentar de novo, sem dizer a letra certa.')
  );

export const summaryFor = (lesson, mistakes, nextTitle) =>
  one(
    `${lessonContext(lesson)}\nA criança concluiu a lição com ${mistakes} erro(s) antes de acertar. ` +
    `Escreva um pequeno resumo só dela: o que ela entendeu bem${mistakes ? ' e como se corrigiu' : ''}.` +
    (nextTitle ? ` Termine dizendo que o próximo passo é "${nextTitle}".` : ' Diga que ela terminou o curso.')
  );

export const helpFor = (lesson, mode, mistakes) =>
  one(
    `${lessonContext(lesson)}\nA criança já errou ${mistakes} vez(es) e pediu ${mode === 'hint'
      ? 'uma DICA: dê uma pista que a leve a pensar, sem dizer a alternativa certa nem a letra.'
      : 'que você EXPLIQUE DE OUTRO JEITO: use uma analogia do dia a dia, sem dizer a alternativa certa nem a letra.'}`
  );
