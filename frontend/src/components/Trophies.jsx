import { Lock, Star } from 'lucide-react';
import Section from './Section.jsx';
import { ACH_COLORS, ACH_ICONS } from './icons.js';

export default function Trophies({ trophies }) {
  const { earned, next } = trophies;
  return (
    <Section title="Seu mural de troféus" sub="Coisas incríveis que você já fez"
      right={<a href="#/conquistas" className="text-xs font-semibold text-brand-600">Ver todos</a>}>
      <div>
        <ul className="flex justify-between">
          {earned.map((t) => {
            const Icon = ACH_ICONS[t.icon] ?? Star;
            return (
              <li key={t.id} className="flex w-[76px] flex-col items-center gap-2 text-center">
                <span className={`grid h-[50px] w-[50px] place-items-center rounded-2xl ${ACH_COLORS[t.theme] ?? ACH_COLORS.purple}`}><Icon size={22} strokeWidth={1.7} /></span>
                <span className="text-[11px] font-semibold leading-tight">{t.name}</span>
              </li>
            );
          })}
        </ul>

        {next && (
          <div className="mt-5 flex items-center gap-3 border-t border-[#C9CFE3] pt-4">
            <Lock size={14} className="text-ink-soft" />
            <div>
              <p className="text-[11px] font-semibold">Próxima: {next.name}</p>
              <p className="text-[10px] text-ink-soft">
                {next.daysLeft != null ? `Faltam só ${next.daysLeft} dias. Não deixa o fogo apagar!` : next.description}
              </p>
            </div>
          </div>
        )}
      </div>
    </Section>
  );
}
