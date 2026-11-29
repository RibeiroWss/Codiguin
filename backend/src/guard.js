// Proteções do chat: o Codiguin ajuda a pensar, mas NÃO entrega a resposta de lições nem de desafios.
// Duas camadas além das instruções dadas à IA (modelos pequenos às vezes escapam delas):
//  1) pedido de resposta na entrada  -> resposta pronta, sem chamar a IA;
//  2) vazamento na saída             -> corta o texto no meio e troca por um aviso.

const norm = (t) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

const ASKS = [
  /\bresposta (certa|correta|final)\b/, /\balternativa (certa|correta)\b/, /\bgabarito\b/,
  /\bqual (e|eh|seria|foi) a (resposta|alternativa|letra)\b/, /\bqual (letra|alternativa|opcao)\b/,
  /\bme (da|de|diz|diga|fala|fale|conta|mostra|mostre) (a |o )?(resposta|gabarito|resultado|numero|letra|alternativa)\b/,
  /\bqual (e |eh |seria )?o (proximo|ultimo|resultado|numero)\b/, /\bqual numero (vem|falta|entra)\b/,
  /\b(resolve|resolva|responde|responda|faz|faca|termina|acaba) (o|a|esse|essa|isso|tudo)? ?(desafio|exercicio|quiz|questao|pergunta|licao|atividade)\b/,
  /\bqual (devo|eu devo|e pra) (marcar|escolher|clicar)\b/, /\b(marco|escolho|clico) (a|b|c|qual)\b/,
];
export const asksForAnswer = (text) => ASKS.some((r) => r.test(norm(text)));

export const REFUSAL =
  'Essa eu não posso entregar: **a resposta é sua**! Mas posso dar uma pista. Me conta o que você já pensou até aqui?';
export const LEAK_NOTICE =
  ' Opa, quase deixei escapar a resposta! O desafio é seu. Tenta de novo e me conta o que você acha.';

// Usado enquanto a resposta da IA chega em pedaços. Chame push(pedaço) e end().
export function streamGuard({ lesson, challenge, send, onBlock }) {
  let sent = '', pending = '', blocked = false;
  const answerNum = challenge ? String(challenge.answer) : null;
  const option = lesson ? norm(lesson.options[lesson.correct]) : null;
  const letter = lesson ? 'abc'[lesson.correct] : null;

  const leaks = (sentence) => {
    const s = norm(sentence);
    if (lesson) {
      if (/\b(alternativa|letra|opcao|resposta)\s+(certa|correta)\s*(e|eh|seria)?\s*(a\s+)?(letra\s+)?["(]?([abc])\b/.test(s)) return true;
      if (new RegExp(`\\b(alternativa|letra|opcao)\\s+${letter}\\b.*\\b(certa|correta)\\b|\\b(certa|correta)\\b.*\\b(alternativa|letra|opcao)\\s+${letter}\\b`).test(s)) return true;
      if (option && option.length >= 3 && s.includes(option) && /(certa|correta|resposta|gabarito|marque|escolha|e essa)/.test(s)) return true;
    }
    if (challenge) {
      if (new RegExp(`(^|[^\\d.,])${answerNum}($|[^\\d])`).test(s) && /(proximo|resposta|vem|falta|resultado|numero|e o|seria)/.test(s)) return true;
    }
    return false;
  };

  const emit = (chunk) => {
    if (blocked || !chunk) return;
    if (leaks(sent + chunk)) { blocked = true; onBlock?.(); send(sent ? LEAK_NOTICE : LEAK_NOTICE.trim()); return; }
    sent += chunk; send(chunk);
  };

  return {
    push(d) {
      if (blocked) return;
      pending += d;
      let m;
      while ((m = pending.match(/^[\s\S]*?[.!?\n](?=\s|$)/))) { emit(m[0]); pending = pending.slice(m[0].length); if (blocked) return; }
    },
    end() { if (!blocked && pending) emit(pending); pending = ''; return !blocked; },
  };
}
