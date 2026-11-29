import { useEffect, useRef, useState } from 'react';
import { MessageCircle, Send, X } from 'lucide-react';
import { api, streamChat } from '../api.js';
import { Avatar } from './Avatars.jsx';
import Rich from './Rich.jsx';

// Botão flutuante + janelinha de conversa com o Codiguin (resposta aparece enquanto é escrita)
export default function ChatBubble({ lesson }) {
  const [enabled, setEnabled] = useState(true); // o botão aparece sempre; se a IA estiver desligada, a janelinha avisa
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const end = useRef(null);
  const abort = useRef(null);

  useEffect(() => { api.chatStatus().then((s) => setEnabled(s.enabled)).catch(() => {}); }, []);
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [msgs, open]);
  useEffect(() => () => abort.current?.abort(), []);

  async function send(e) {
    e.preventDefault();
    const content = text.trim();
    if (!content || busy) return;
    const next = [...msgs, { role: 'user', content }];
    setMsgs([...next, { role: 'assistant', content: '' }]);
    setText(''); setError(''); setBusy(true);
    abort.current = new AbortController();
    try {
      await streamChat(next, lesson, (d) => setMsgs((m) => {
        const copy = [...m]; copy[copy.length - 1] = { role: 'assistant', content: copy.at(-1).content + d }; return copy;
      }), abort.current.signal);
    } catch (err) {
      if (err.name !== 'AbortError') setError(err.message);
      setMsgs((m) => (m.at(-1)?.content ? m : m.slice(0, -1)));
    } finally { setBusy(false); }
  }

  return (
    <>
      {!open && (
        <button onClick={() => setOpen(true)} aria-label="Conversar com o Codiguin"
                className="fixed bottom-4 right-4 z-30 flex items-center gap-2 rounded-full bg-brand-500 p-4 text-[13px] font-bold text-white shadow-lg hover:bg-brand-600 sm:bottom-5 sm:right-5 sm:px-5 sm:py-3">
          <MessageCircle size={18} /> <span className="hidden sm:inline">Conversar com o Codiguin</span>
        </button>
      )}
      {open && (
        <section role="dialog" aria-label="Conversa com o Codiguin"
                 className="fixed bottom-5 right-5 z-30 flex h-[min(560px,calc(100vh-40px))] w-[min(380px,calc(100vw-32px))] flex-col overflow-hidden rounded-[18px] border border-line bg-white shadow-[0_24px_60px_rgba(24,18,56,.35)]">
          <header className="flex items-center gap-3 border-b border-[#E3E7F1] bg-[#F9FAFD] px-4 py-3">
            <span className="grid h-10 w-10 place-items-center overflow-hidden rounded-xl bg-brand-100"><Avatar id="codiguin" className="h-8 w-8" /></span>
            <div className="leading-tight"><b className="block text-sm">Codiguin</b><small className="text-[11px] font-semibold text-emerald-600">● online agora</small></div>
            <button onClick={() => setOpen(false)} aria-label="Fechar conversa" className="ml-auto rounded-lg p-1.5 text-ink-soft hover:bg-slate-100"><X size={16} /></button>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
            <p className="max-w-[85%] rounded-2xl rounded-tl-sm bg-[#F3ECFF] px-4 py-3 text-[13px] leading-relaxed">
              Oi! Eu sou o Codiguin. Pode me perguntar qualquer dúvida de código ou da sua lição.
            </p>
            {!enabled && (
              <p role="status" className="rounded-2xl bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900">
                Eu ainda estou dormindo por aqui: a IA não foi ligada neste servidor. Peça a um adulto para seguir o passo "Codiguin IA" do README.
              </p>
            )}
            {msgs.map((m, i) => (
              <p key={i} className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-[13px] leading-relaxed ${
                m.role === 'user' ? 'ml-auto rounded-tr-sm bg-brand-500 text-white' : 'rounded-tl-sm bg-[#F3ECFF]'}`}>
                {m.role === 'assistant' && !m.content ? <span className="text-ink-soft">digitando…</span> : <Rich text={m.content} />}
              </p>
            ))}
            {error && <p role="alert" className="text-center text-xs font-semibold text-red-600">{error}</p>}
            <div ref={end} />
          </div>

          <form onSubmit={send} className="flex items-center gap-2 border-t border-[#E3E7F1] p-3">
            <input value={text} disabled={!enabled} onChange={(e) => setText(e.target.value)} maxLength={500} placeholder="Escreva sua dúvida…" aria-label="Mensagem"
                   className="min-w-0 flex-1 rounded-xl bg-slate-100 px-3.5 py-2.5 text-[13px] outline-none" />
            <button disabled={!enabled || busy || !text.trim()} aria-label="Enviar" className="grid h-10 w-10 place-items-center rounded-xl bg-brand-500 text-white disabled:bg-slate-200 disabled:text-slate-400"><Send size={16} /></button>
          </form>
          <p className="px-4 pb-2.5 text-center text-[10px] text-ink-soft">Não compartilhe dados pessoais. O Codiguin é uma IA e pode errar.</p>
        </section>
      )}
    </>
  );
}
