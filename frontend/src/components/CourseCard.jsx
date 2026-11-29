import { ArrowRight, Lock } from 'lucide-react';

export const DIFFICULTY = { facil: 'Fácil', medio: 'Médio', dificil: 'Difícil' };

// Classes completas para o Tailwind enxergar (sem montar string dinâmica)
export const THEMES = {
  purple: { banner: 'bg-brand-100', text: 'text-brand-600', bar: 'bg-brand-500' },
  green:  { banner: 'bg-emerald-100', text: 'text-emerald-700', bar: 'bg-emerald-600' },
  indigo: { banner: 'bg-indigo-100', text: 'text-indigo-600', bar: 'bg-indigo-600' },
};

function buttonLabel(c) {
  if (c.locked) return 'Bloqueado';
  if (c.completed) return 'Rever curso';
  return c.enrolled ? 'Continuar' : 'Bora começar';
}

// O cartão inteiro leva para a página do curso (a trilha com as fases)
export default function CourseCard({ c }) {
  const t = THEMES[c.theme];
  const meta = c.locked ? c.lockReason : c.completed ? 'Curso concluído. Mandou bem!' : `Lição ${c.lessonsDone + 1} · ${c.nextLesson}`;
  return (
    <article className="overflow-hidden cg-card cg-lift">
      <a href={`#/curso/${c.id}`} className={`relative flex h-[68px] items-center gap-4 px-5 ${t.banner}`}>
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-white text-[22px]" aria-hidden="true">{c.locked ? '🔒' : c.emoji}</span>
        <span className={`font-mono text-base font-bold ${t.text}`}>{c.bannerText}</span>
        <span className="absolute right-4 top-2 rounded-full bg-white px-2.5 py-0.5 text-[10px] font-semibold">{c.minutes} min</span>
      </a>
      <div className="p-5">
        <p className={`text-[9px] font-bold uppercase tracking-wider ${t.text}`}>{c.topic} · {DIFFICULTY[c.difficulty]}</p>
        <h3 className="mt-1.5 text-[15px] font-bold">{c.title}</h3>
        <p className="mt-1 text-[11px] text-ink-soft">{meta}</p>

        <div className="mt-4 flex justify-between text-[10px] text-ink-soft">
          <span>{c.lessonsDone} de {c.totalLessons} lições</span>
          <span className={`font-bold ${t.text}`}>{c.progress}%</span>
        </div>
        <div className="mt-1.5 h-1.5 rounded-full bg-slate-100">
          <div className={`h-full rounded-full ${t.bar}`} style={{ width: `${c.progress}%` }} />
        </div>

        <a href={`#/curso/${c.id}`}
           className={`mt-4 flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-[11px] font-semibold ${
             c.locked ? 'border border-slate-200 bg-slate-100 text-ink-soft'
             : c.enrolled && !c.completed ? 'bg-brand-500 text-white hover:bg-brand-600' : 'border border-slate-200 bg-slate-50 text-brand-700'}`}>
          {c.locked && <Lock size={13} />}
          {buttonLabel(c)}
          {!c.locked && <ArrowRight size={14} />}
        </a>
      </div>
    </article>
  );
}
