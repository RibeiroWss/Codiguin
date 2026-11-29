import { BarChart3, BookOpen, CircleHelp, Compass, LayoutGrid, ShoppingBag, Star, Trophy, UserRound, X } from 'lucide-react';
import { useState } from 'react';
import Logo from './Logo.jsx';
import HelpModal from './HelpModal.jsx';

const items = [
  { label: 'Painel', icon: LayoutGrid, to: '/' },
  { label: 'Meus Cursos', icon: BookOpen, to: '/cursos' },
  { label: 'Explorar', icon: Compass, to: '/explorar' },
  { label: 'Conquistas', icon: Trophy, to: '/conquistas' },
  { label: 'Loja', icon: ShoppingBag, to: '/loja' },
  { label: 'Meu progresso', icon: BarChart3, to: '/progresso' },
  { label: 'Meu perfil', icon: UserRound, to: '/perfil' },
];

// No computador fica fixa ao lado; no celular vira uma gaveta que abre pelo botão de menu
export default function Sidebar({ route, open = false, onClose }) {
  const [help, setHelp] = useState(false);
  return (
    <>
    {open && <div className="fixed inset-0 z-40 bg-[rgba(24,18,56,.5)] lg:hidden" onClick={onClose} aria-hidden="true" />}
    <aside className={`${open ? 'fixed inset-y-0 left-0 z-50 flex w-[260px] overflow-y-auto shadow-2xl' : 'hidden'} h-screen shrink-0 flex-col border-r border-slate-200 bg-white cg-side px-4 py-6 lg:sticky lg:top-0 lg:z-auto lg:flex lg:w-[200px] lg:shadow-none`}>
      <div className="flex items-center justify-between">
        <Logo />
        <button onClick={onClose} aria-label="Fechar menu" className="grid h-9 w-9 place-items-center rounded-[10px] text-ink-soft hover:bg-slate-100 lg:hidden">
          <X size={20} />
        </button>
      </div>
      <p className="mb-5 mt-2 text-[11px] text-ink-soft">Um pouquinho a cada dia</p>

      <p className="mb-2 mt-3 text-[10px] font-medium uppercase tracking-wide text-ink-soft">Seu espaço</p>
      <nav className="space-y-1">
        {items.map(({ label, icon: Icon, to }) => (
          <a key={label} href={`#${to}`} onClick={onClose} aria-current={route === to ? 'page' : undefined}
             className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium ${
               route === to ? 'bg-brand-100 text-brand-600' : 'text-ink/80 hover:bg-slate-50'}`}>
            <Icon size={18} strokeWidth={1.8} /> {label}
          </a>
        ))}
      </nav>

      <div className="mt-auto space-y-6">
        <div className="rounded-2xl bg-brand-50 p-3.5">
          <Star size={20} className="text-brand-500" strokeWidth={1.6} />
          <p className="mt-2 text-xs font-bold">Grandes ideias começam pequenas.</p>
          <p className="mt-1 text-[11px] leading-snug text-ink-soft">Experimente algo novo hoje. Seu próximo “aha!” está esperando.</p>
          <a href="#/explorar" className="mt-3 flex w-full items-center justify-between rounded-lg bg-white px-3 py-2 text-[11px] font-semibold text-brand-600">
            Bora explorar <span>›</span>
          </a>
        </div>
        <button type="button" onClick={() => { onClose?.(); setHelp(true); }} aria-haspopup="dialog"
                className="flex items-center gap-3 rounded-lg px-2 py-1 text-left text-[13px] font-medium text-ink/80 hover:text-brand-600">
          <CircleHelp size={18} strokeWidth={1.8} /> Ajuda e suporte
        </button>
      </div>
    </aside>
    {help && <HelpModal onClose={() => setHelp(false)} />}
    </>
  );
}
