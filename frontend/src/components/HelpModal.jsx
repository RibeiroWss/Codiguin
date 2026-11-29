import { useEffect, useRef } from 'react';
import { CircleHelp, Mail, X } from 'lucide-react';

export const SUPPORT_EMAIL = 'walisson.ribeiro@sga.pucminas.br';
const MAILTO = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('Suporte Codiguin')}&body=${encodeURIComponent('Olá! Preciso de ajuda com o Codiguin.\n\nO que aconteceu:\n')}`;

// Pop-up de Ajuda e suporte: mesmo visual da janelinha de notificações, mas no centro da tela.
// Fecha pelo X, pelo botão Fechar, clicando fora ou apertando Esc.
export default function HelpModal({ onClose }) {
  const closeRef = useRef(null);

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    const back = document.activeElement;
    closeRef.current?.focus();
    return () => { window.removeEventListener('keydown', onKey); back?.focus?.(); };
  }, [onClose]);

  return (
    <>
      <div className="cg-ov hp" onClick={onClose} />
      <div className="cg-hp" role="dialog" aria-modal="true" aria-labelledby="cg-hp-title">
        <div className="cg-sh" style={{ background: '#fff' }}>
          <h2 id="cg-hp-title" className="flex items-center gap-2"><CircleHelp size={18} className="text-brand-500" /> Ajuda e suporte</h2>
          <button ref={closeRef} onClick={onClose} aria-label="Fechar" className="rounded-lg p-1.5 text-ink-soft hover:bg-slate-100"><X size={16} /></button>
        </div>
        <div className="px-5 py-5 text-center sm:px-6">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-brand-100 text-brand-600"><Mail size={26} /></span>
          <p className="mt-4 text-sm font-bold">Precisa de uma mãozinha?</p>
          <p className="mt-1.5 text-xs leading-relaxed text-[#4B5563]">
            Ficou com alguma dúvida, encontrou um problema ou quer dar uma ideia? Mande um e-mail para a equipe do Codiguin que a gente responde.
          </p>
          <a href={MAILTO} onClick={onClose}
             className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-500 px-4 py-3 text-sm font-semibold text-white hover:bg-brand-600">
            <Mail size={16} /> Enviar e-mail para o suporte
          </a>
          <p className="mt-3 break-all text-[11px] text-ink-soft">{SUPPORT_EMAIL}</p>
        </div>
        <div className="flex justify-end border-t border-[#E3E7F1] px-5 py-3.5">
          <button onClick={onClose} className="text-xs font-semibold text-ink-soft">Fechar</button>
        </div>
      </div>
    </>
  );
}
