import { useEffect, useState } from 'react';
import { Check, Flame, Target, Trophy, Unlock, X } from 'lucide-react';
import { api } from '../api.js';

const ICONS = { flame: Flame, target: Target, trophy: Trophy, unlock: Unlock };
const TONES = { orange: 'bg-orange-100 text-orange-600', purple: 'bg-brand-100 text-brand-600', green: 'bg-emerald-100 text-emerald-600', blue: 'bg-sky-100 text-sky-600' };

function when(iso) {
  const days = Math.floor((Date.now() - new Date(iso)) / 864e5);
  return days <= 0 ? 'Hoje' : days === 1 ? 'Ontem' : `Há ${days} dias`;
}

// Janelinha de notificações (abre pelo sininho)
export default function Notifications({ onClose, onRead }) {
  const [data, setData] = useState(null);
  const [tab, setTab] = useState('all');

  useEffect(() => { api.notifications().then(setData).catch(() => setData({ items: [], unread: 0 })); }, []);

  async function markAll() {
    await api.readNotifications().catch(() => {});
    setData((d) => ({ unread: 0, items: d.items.map((n) => ({ ...n, unread: false })) }));
    onRead();
  }

  const items = (data?.items ?? []).filter((n) => tab === 'all' || n.unread);

  return (
    <>
      <div className="cg-ov" onClick={onClose} />
      <div className="cg-np" role="dialog" aria-label="Notificações">
        <div className="cg-sh" style={{ background: '#fff' }}>
          <h2>Notificações</h2>
          <button onClick={onClose} aria-label="Fechar" className="rounded-lg p-1.5 text-ink-soft hover:bg-slate-100"><X size={16} /></button>
        </div>
        <div className="flex border-b border-[#E3E7F1] px-5" role="tablist">
          {[['all', 'Todas'], ['unread', `Não lidas${data?.unread ? ` · ${data.unread}` : ''}`]].map(([id, label]) => (
            <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
                    className={`-mb-px border-b-2 px-3.5 py-2.5 text-xs font-semibold ${tab === id ? 'border-brand-500 text-brand-600' : 'border-transparent text-ink-soft'}`}>
              {label}
            </button>
          ))}
        </div>
        {!data && <p className="p-5 text-xs text-ink-soft">Carregando…</p>}
        {data && items.length === 0 && <p className="p-5 text-xs text-ink-soft">{tab === 'unread' ? 'Tudo lido por aqui!' : 'Nada novo por enquanto.'}</p>}
        {items.map((n) => {
          const Icon = ICONS[n.icon] ?? Trophy;
          return (
            <div key={n.id} className={`cg-ni ${n.unread ? 'u' : ''}`}>
              <span className={`tl ${TONES[n.tone] ?? TONES.purple}`}><Icon size={18} /></span>
              <div>
                <b>{n.title}</b><p>{n.text}</p><small>{when(n.at)}</small>
              </div>
              {n.unread && <i className="dot" />}
            </div>
          );
        })}
        <div className="flex items-center justify-between px-5 py-3.5">
          <button onClick={markAll} className="flex items-center gap-1.5 text-xs font-semibold text-brand-600"><Check size={14} /> Marcar tudo como lido</button>
          <button onClick={onClose} className="text-xs font-semibold text-ink-soft">Fechar</button>
        </div>
      </div>
    </>
  );
}
