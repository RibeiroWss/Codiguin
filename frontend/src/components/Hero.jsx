import { ArrowRight, Clock } from 'lucide-react';

// O robozinho correndo (o mesmo do protótipo): pernas e braços balançam, o chão anda
function RunnerBot() {
  return (
    <div className="rb" aria-hidden="true">
      <svg viewBox="0 0 64 64">
        <g className="sp" stroke="#8B5CF6" strokeWidth="2" strokeLinecap="round"><path d="M6 30h8M2 38h10M8 46h6" /></g>
        <g className="lA"><rect x="24" y="44" width="6" height="16" rx="3" fill="#5B21B6" /></g>
        <g className="lB"><rect x="34" y="44" width="6" height="16" rx="3" fill="#5B21B6" /></g>
        <g className="aA"><rect x="18" y="34" width="5" height="14" rx="2.5" fill="#A78BFA" /></g>
        <g className="aB"><rect x="41" y="34" width="5" height="14" rx="2.5" fill="#A78BFA" /></g>
        <rect x="21" y="32" width="22" height="16" rx="6" fill="#A78BFA" />
        <rect x="27" y="37" width="10" height="6" rx="2" fill="#EDE4FF" />
        <line x1="32" y1="5" x2="32" y2="11" stroke="#5B21B6" strokeWidth="2" strokeLinecap="round" />
        <circle cx="32" cy="4.5" r="2.5" fill="#F97316" />
        <rect x="17" y="11" width="30" height="21" rx="8" fill="#7C3AED" />
        <rect x="21" y="15" width="22" height="13" rx="5" fill="#EDE4FF" />
        <circle cx="28" cy="21.5" r="2.2" fill="#4C1D95" /><circle cx="36" cy="21.5" r="2.2" fill="#4C1D95" />
        <path d="M29 25q3 2.4 6 0" stroke="#4C1D95" strokeWidth="1.6" strokeLinecap="round" fill="none" />
      </svg>
    </div>
  );
}

const chipBase = 'absolute grid h-[62px] w-[62px] place-items-center rounded-2xl font-mono text-2xl font-bold';

export default function Hero({ featured, minutesLeft }) {
  const to = featured ? `#/curso/${featured.id}/licao/${featured.position}` : '#/explorar';
  return (
    <div className="flex flex-col gap-5">
      <section className="relative min-h-[294px] overflow-hidden rounded-[18px] bg-brand-hero p-7 text-white shadow-[0_1px_3px_rgba(30,30,70,.15)]">
        <div className="absolute -right-[47px] top-[70px] h-[300px] w-[300px] rounded-full border border-white/20" aria-hidden="true" />
        <div className="absolute right-3 top-[87px] hidden h-[190px] w-[200px] sm:block" aria-hidden="true">
          <span className={`${chipBase} left-0 top-2 -rotate-6 bg-[#C4B5FD]`}>{'{ }'}</span>
          <span className={`${chipBase} right-0 top-0 rotate-6 bg-brand-100 text-brand-600`}>{'</>'}</span>
          <span className={`${chipBase} bottom-0 left-[62px] -rotate-3 bg-[#6EE7B7] text-[#064E3B]`}>if</span>
        </div>
        <div className="relative">
          <p className="text-[9px] font-semibold uppercase tracking-[.08em] opacity-90">Um pouquinho por dia leva longe</p>
          <h2 className="mt-3 max-w-[460px] text-[26px] font-extrabold leading-tight">Seu próximo codiguin começa aqui!</h2>
          <p className="mt-2 max-w-[460px] text-base leading-snug opacity-90">
            {featured ? `Volte para o seu curso “${featured.title}” e deixe a curiosidade crescer.` : 'Escolha um curso e comece a sua aventura.'}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-4">
            <a href={to} className="flex items-center gap-4 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-brand-700 hover:bg-brand-50">
              {featured ? 'Continuar lição' : 'Explorar cursos'} <ArrowRight size={16} />
            </a>
            {featured && <span className="text-[11px] opacity-90">Só {featured.minutes} minutinhos</span>}
          </div>
        </div>
      </section>

      <div className="cg-rn" role="img" aria-label="Robô Codiguin correndo">
        <div className="tx">Corre que o código te espera!</div>
        <span className="fl"><Clock size={12} />{minutesLeft > 0 ? `Faltam ${minutesLeft} min pra meta` : 'Meta de hoje batida!'}</span>
        <div className="gr" />
        <RunnerBot />
      </div>
    </div>
  );
}
