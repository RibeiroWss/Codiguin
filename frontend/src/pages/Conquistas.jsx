import { useEffect, useState } from 'react';
import { Lock } from 'lucide-react';
import { api } from '../api.js';
import Section, { PageBanner } from '../components/Section.jsx';
import { ACH_COLORS, ACH_ICONS } from '../components/icons.js';

const TABS = [['all', 'Todas'], ['earned', 'Desbloqueadas'], ['locked', 'Bloqueadas']];

export default function Conquistas({ version }) {
  const [data, setData] = useState(null);
  const [tab, setTab] = useState('all');
  const [error, setError] = useState('');

  useEffect(() => { api.achievements().then(setData).catch((e) => setError(e.message)); }, [version]);

  if (!data) return <p className="text-ink-soft">{error || 'Carregando…'}</p>;

  const items = data.items.filter((a) => tab === 'all' || (tab === 'earned' ? a.earned : !a.earned));
  const { next } = data;
  const earned = data.items.filter((a) => a.earned);

  return (
    <div className="space-y-7">
      <PageBanner title="Conquistas" sub="Cada bug resolvido merece um troféu!"
        right={<span className="cg-chip">{data.earnedCount} de {data.total}</span>} />

      <div className="grid gap-5 lg:grid-cols-2">
        <Section title="Seu mural" sub="Troféus que já são seus">
          {earned.length === 0 && <p className="text-sm text-ink-soft">Seu primeiro troféu está logo ali. Bora fazer uma lição?</p>}
          <ul className="flex flex-wrap gap-4">
            {earned.slice(0, 6).map((a) => {
              const Icon = ACH_ICONS[a.icon] ?? ACH_ICONS.trophy;
              return (
                <li key={a.id} className="flex w-[84px] flex-col items-center gap-2 text-center">
                  <span className={`grid h-[50px] w-[50px] place-items-center rounded-2xl ${ACH_COLORS[a.theme] ?? ACH_COLORS.purple}`}><Icon size={22} strokeWidth={1.7} /></span>
                  <span className="text-[11px] font-semibold leading-tight">{a.name}</span>
                </li>
              );
            })}
          </ul>
        </Section>

        {next ? (
          <Section title="Próxima conquista" sub="A que está mais pertinho">
            <h3 className="text-[17px] font-bold">{next.name}</h3>
            <p className="mt-1 text-[12px] text-ink-soft">
              {next.daysLeft != null ? `Mais ${next.daysLeft} dias codando e ela é sua. Não deixa o fogo apagar!` : next.description}
            </p>
            {next.percent != null && (
              <>
                <div className="mt-4 flex justify-between text-[10px] text-ink-soft">
                  <span>{next.streak} de {next.target} dias</span><b className="text-brand-600">{next.percent}%</b>
                </div>
                <div className="mt-1.5 h-1.5 rounded-full bg-slate-100"><div className="h-full rounded-full bg-brand-500" style={{ width: `${next.percent}%` }} /></div>
              </>
            )}
          </Section>
        ) : (
          <Section title="Próxima conquista"><p className="text-sm font-semibold text-brand-700">Uau! Você ganhou todos os troféus.</p></Section>
        )}
      </div>

      <Section title="Todas as conquistas" sub="Um troféu por aventura" tinted
        right={(
          <div className="flex gap-1.5" role="tablist">
            {TABS.map(([id, label]) => (
              <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
                      className={`rounded-lg px-3.5 py-2 text-[11px] font-semibold ${tab === id ? 'bg-brand-100 text-brand-600' : 'text-ink-soft hover:bg-slate-200/70'}`}>{label}</button>
            ))}
          </div>
        )}>
        <ul className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {items.map((a) => {
            const Icon = a.earned ? ACH_ICONS[a.icon] ?? ACH_ICONS.trophy : Lock;
            return (
              <li key={a.id} className={`rounded-2xl border border-line p-3 text-center sm:p-5 ${a.earned ? 'bg-white' : 'bg-slate-50'}`}>
                <span className={`mx-auto grid h-14 w-14 place-items-center rounded-2xl ${a.earned ? ACH_COLORS[a.theme] : 'bg-slate-200 text-ink-soft'}`}><Icon size={24} strokeWidth={1.7} /></span>
                <h3 className={`mt-3 text-[13px] font-bold ${a.earned ? '' : 'text-slate-600'}`}>{a.name}</h3>
                <p className="mt-1 text-[11px] text-ink-soft">{a.description}</p>
              </li>
            );
          })}
        </ul>
      </Section>
    </div>
  );
}
