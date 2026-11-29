import { useEffect, useRef, useState } from 'react';
import { Send } from 'lucide-react';
import { api, streamChat } from '../api.js';
import { Avatar } from './Avatars.jsx';
import Rich from './Rich.jsx';

// Conversa de verdade dentro da resposta da lição: o feedback abre o papo e a criança pode tirar dúvidas.
// O servidor nunca entrega a alternativa certa (veja guard.js).
export default function FeedbackChat({ courseId, position, feedback, canAsk = true, canHelp = true }) {
  const [msgs, setMsgs] = useState([{ role: 'assistant', content: feedback }]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const box = useRef(null);
  const abort = useRef(null);

  useEffect(() => { setMsgs([{ role: 'assistant', content: feedback }]); }, [feedback]);
  useEffect(() => { box.current?.scrollTo({ top: box.current.scrollHeight, behavior: 'smooth' }); }, [msgs]);
  useEffect(() => () => abort.current?.abort(), []);

  const patchLast = (fn) => setMsgs((m) => { const c = [...m]; c[c.length - 1] = fn(c.at(-1)); return c; });

  async function help(mode) {
    if (busy) return;
    setError(''); setBusy(true);
    setMsgs((m) => [...m, { role: 'user', content: mode === 'hint' ? 'Me dá uma dica' : 'Explica de outro jeito' }, { role: 'assistant', content: '' }]);
    try {
      const r = await api.askLesson(courseId, position, mode);
      patchLast(() => ({ role: 'assistant', content: r.text }));
    } catch (e) { setError(e.message); setMsgs((m) => m.slice(0, -1)); }
    finally { setBusy(false); }
  }

  async function send(e) {
    e.preventDefault();
    const content = text.trim();
    if (!content || busy) return;
    const next = [...msgs, { role: 'user', content }];
    setMsgs([...next, { role: 'assistant', content: '' }]);
    setText(''); setError(''); setBusy(true);
    abort.current = new AbortController();
    try {
      await streamChat(next, { courseId: Number(courseId), position }, (d) => patchLast((l) => ({ ...l, content: l.content + d })), abort.current.signal);
    } catch (err) {
      if (err.name !== 'AbortError') setError(err.message);
      setMsgs((m) => (m.at(-1)?.content ? m : m.slice(0, -1)));
    } finally { setBusy(false); }
  }

  return (
    <div className="cg-ai !p-0 overflow-hidden">
      <div className="flex items-center gap-3 border-b border-[#E3E7F1] bg-[#F9FAFD] px-5 py-3">
        <span className="grid h-10 w-10 place-items-center overflow-hidden rounded-xl bg-brand-100"><Avatar id="codiguin" className="h-8 w-8" /></span>
        <div className="leading-tight"><b className="block text-sm">Codiguin IA</b><small className="text-[11px] font-semibold text-emerald-600">● online agora</small></div>
      </div>

      <div ref={box} className="max-h-[300px] space-y-3 overflow-y-auto px-5 py-4" aria-live="polite">
        {msgs.map((m, i) => (
          <p key={i} className={`max-w-[88%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-[13px] leading-relaxed ${
            m.role === 'user' ? 'ml-auto rounded-tr-sm bg-brand-500 text-white' : 'rounded-tl-sm bg-[#F3ECFF]'}`}>
            {m.role === 'assistant' && !m.content ? <span className="text-ink-soft">digitando…</span> : <Rich text={m.content} />}
          </p>
        ))}
        {error && <p role="alert" className="text-center text-xs font-semibold text-red-600">{error}</p>}
      </div>

      {canAsk && (
        <div className="border-t border-[#E3E7F1] p-3">
          {canHelp && (
            <div className="mb-2 flex flex-wrap gap-2">
              <button type="button" disabled={busy} onClick={() => help('hint')} className="cg-btn g !px-3 !py-1.5 !text-[11px]">Me dá uma dica</button>
              <button type="button" disabled={busy} onClick={() => help('explain')} className="cg-btn g !px-3 !py-1.5 !text-[11px]">Explica de outro jeito</button>
            </div>
          )}
          <form onSubmit={send} className="flex items-center gap-2">
            <input value={text} onChange={(e) => setText(e.target.value)} maxLength={500} placeholder="Tem alguma dúvida sobre a lição? Pergunte aqui…" aria-label="Sua dúvida"
                   className="min-w-0 flex-1 rounded-xl bg-slate-100 px-3.5 py-2.5 text-[13px] outline-none" />
            <button disabled={busy || !text.trim()} aria-label="Enviar" className="grid h-10 w-10 place-items-center rounded-xl bg-brand-500 text-white disabled:bg-slate-200 disabled:text-slate-400"><Send size={16} /></button>
          </form>
          <p className="mt-2 text-center text-[10px] text-ink-soft">O Codiguin dá pistas, mas não entrega a resposta. Não compartilhe dados pessoais.</p>
        </div>
      )}
    </div>
  );
}
