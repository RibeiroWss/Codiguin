import { useEffect, useState } from 'react';
import { ChevronRight, Compass } from 'lucide-react';
import { api } from '../api.js';
import CourseCard from './CourseCard.jsx';
import Section from './Section.jsx';

const TABS = [
  { id: 'in_progress', label: 'Em andamento' },
  { id: 'recommended', label: 'Recomendados' },
  { id: 'completed', label: 'Concluídos' },
];

export default function Courses({ initial }) {
  const [tab, setTab] = useState('in_progress');
  const [courses, setCourses] = useState(initial);

  useEffect(() => { api.courses(tab).then(setCourses); }, [tab, initial]);

  return (
    <Section title="Bora continuar a aventura 🚀" sub="Suas missões de código estão aqui" tinted
      right={(
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex max-w-full gap-1.5 overflow-x-auto" role="tablist">
            {TABS.map((t) => (
              <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}
                      className={`whitespace-nowrap rounded-lg px-3.5 py-2 text-[11px] font-semibold ${
                        tab === t.id ? 'bg-brand-100 text-brand-600' : 'text-ink-soft hover:bg-slate-200/70'}`}>
                {t.label}
              </button>
            ))}
          </div>
          <a href="#/cursos" className="flex items-center gap-1 text-xs font-semibold text-brand-600">Ver todos <ChevronRight size={14} /></a>
        </div>
      )}>
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {courses.length === 0 && <p className="col-span-full text-sm text-ink-soft">Nada por aqui ainda. Que tal começar um curso novo?</p>}
        {courses.map((c) => <CourseCard key={c.id} c={c} />)}
        <a href="#/explorar" className="flex min-h-[200px] flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-[#C9CFE3] p-6 text-center text-xs font-bold text-brand-600 hover:bg-white/60">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-100"><Compass size={22} /></span>
          Quer mais aventura?
          <small className="font-medium text-ink-soft">Veja todos os cursos do Codiguin</small>
        </a>
      </div>
    </Section>
  );
}
