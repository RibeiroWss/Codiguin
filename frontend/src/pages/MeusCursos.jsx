import { useEffect, useState } from 'react';
import { Compass } from 'lucide-react';
import { api } from '../api.js';
import CourseCard from '../components/CourseCard.jsx';
import Section, { PageBanner } from '../components/Section.jsx';

const formatTime = (min) => (min >= 60 ? `${Math.floor(min / 60)}h ${String(min % 60).padStart(2, '0')}min` : `${min} min`);

export default function MeusCursos({ version }) {
  const [data, setData] = useState(null);
  const [tab, setTab] = useState('in_progress');
  const [error, setError] = useState('');

  useEffect(() => { api.catalog().then(setData).catch((e) => setError(e.message)); }, [version]);

  if (!data) return <p className="text-ink-soft">{error || 'Carregando…'}</p>;

  const mine = data.courses.filter((c) => c.enrolled);
  const inProgress = mine.filter((c) => !c.completed);
  const completed = mine.filter((c) => c.completed);
  const teaser = data.courses.find((c) => c.locked); // próximo desafio bloqueado, para dar vontade

  const stats = [
    ['Cursos rolando agora', inProgress.length],
    ['Lições vencidas', mine.reduce((n, c) => n + c.lessonsDone, 0)],
    ['Tempo de código', formatTime(data.totalMinutes)],
  ];

  return (
    <div className="space-y-7">
      <PageBanner title="Meus Cursos" sub="Suas missões de código estão aqui. Bora continuar?" />

      <Section title="Seu resumo" sub="Uma espiadinha no que você já fez" flush>
        <div className="grid divide-y divide-[#E3E7F1] md:grid-cols-3 md:divide-x md:divide-y-0">
          {stats.map(([label, value]) => (
            <div key={label} className="px-6 py-5">
              <p className="text-[11px] text-ink-soft">{label}</p>
              <p className="mt-1.5 text-3xl font-extrabold">{value}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Seus cursos" sub="Em andamento e o próximo desafio" tinted
        right={(
          <div className="flex gap-1.5" role="tablist">
            {[['in_progress', 'Em andamento'], ['completed', 'Concluídos']].map(([id, label]) => (
              <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
                      className={`rounded-lg px-3.5 py-2 text-[11px] font-semibold ${tab === id ? 'bg-brand-100 text-brand-600' : 'text-ink-soft hover:bg-slate-200/70'}`}>
                {label}
              </button>
            ))}
          </div>
        )}>
        {error && <p role="alert" className="mb-3 text-xs font-semibold text-red-600">{error}</p>}
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {(tab === 'completed' ? completed : [...inProgress, ...(teaser ? [teaser] : [])]).map((c) => <CourseCard key={c.id} c={c} />)}
          {tab === 'completed' && completed.length === 0 && <p className="text-sm text-ink-soft">Nenhum curso concluído ainda. O primeiro está pertinho!</p>}
          <a href="#/explorar" className="flex min-h-[200px] flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-[#C9CFE3] p-6 text-center text-xs font-bold text-brand-600 hover:bg-white/60">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-100"><Compass size={22} /></span>
            Quer mais aventura?
            <small className="font-medium text-ink-soft">Veja todos os cursos do Codiguin</small>
          </a>
        </div>
      </Section>

      {tab === 'in_progress' && completed.length > 0 && (
        <Section title="Já concluídos" sub="Missões cumpridas" tinted>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {completed.map((c) => <CourseCard key={c.id} c={c} />)}
          </div>
        </Section>
      )}
    </div>
  );
}
