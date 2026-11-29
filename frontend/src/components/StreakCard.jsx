import { Check, Clock, Flame } from 'lucide-react';

const WEEK = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'];

export default function StreakCard({ streak }) {
  const pct = Math.min(Math.round((streak.todayMinutes / streak.goal) * 100), 100);
  const left = Math.max(streak.goal - streak.todayMinutes, 0);
  const toTrophy = Math.max(7 - streak.days, 0);

  return (
    <section className="cg-sx">
      <div className="cg-sh">
        <h2>Sua sequência</h2>
        <span className="flex items-center gap-1.5 rounded-full bg-orange-100 px-2.5 py-1 text-[10px] font-bold text-orange-700">
          <Clock size={12} /> Meta: {streak.goal} min/dia
        </span>
      </div>

      <div className="flex items-center gap-5 p-5">
        <div className="relative flex h-[88px] w-[88px] flex-none flex-col items-center justify-center rounded-full border-4 border-orange-300 bg-orange-50">
          <b className="text-[34px] font-extrabold leading-none text-orange-700">{streak.days}</b>
          <small className="mt-1 text-[11px] font-semibold text-orange-700">dias seguidos</small>
          <i className="absolute -right-1.5 -top-1 grid h-7 w-7 place-items-center rounded-full border-[3px] border-white bg-orange-500 text-white">
            <Flame size={13} />
          </i>
        </div>
        <div>
          <b className="text-[15px]">Fogo aceso!</b>
          <p className="mt-1 text-xs leading-snug text-ink-soft">
            {toTrophy > 0 ? `Mais ${toTrophy} dias e o troféu de 7 dias é seu.` : 'Você já passou dos 7 dias. Lenda!'}
          </p>
        </div>
      </div>

      <div className="cg-hr px-5 py-4">
        <div className="flex items-baseline justify-between">
          <p><span className="text-[28px] font-extrabold">{streak.todayMinutes}</span>
            <span className="ml-1 text-xs text-ink-soft">/ {streak.goal} min hoje</span></p>
          <span className="text-xs font-bold text-emerald-700">{pct}%</span>
        </div>
        <div className="mt-2 h-2 rounded-full bg-slate-100">
          <div className="h-full rounded-full bg-emerald-600 transition-all" style={{ width: `${pct}%` }} />
        </div>
        <p className="mt-2 text-[11px] text-ink-soft">
          {left > 0 ? `${left} minutos faltantes para a meta diária` : 'Meta diária concluída!'}
        </p>
      </div>

      <div className="grid grid-cols-7 gap-1.5 cg-hr px-5 pb-5 pt-4">
        {WEEK.map((label, i) => {
          const done = streak.week[i]?.done;
          return (
            <span key={i} className={`grid h-8 place-items-center rounded-lg text-[11px] font-semibold ${
              done ? 'bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200' : 'bg-slate-100 text-ink-soft'}`}>
              {done ? <Check size={14} strokeWidth={3} /> : label}
            </span>
          );
        })}
      </div>
    </section>
  );
}
