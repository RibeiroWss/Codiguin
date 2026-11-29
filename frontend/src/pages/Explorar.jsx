import { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { api } from '../api.js';
import CourseCard from '../components/CourseCard.jsx';
import Section from '../components/Section.jsx';

export default function Explorar({ version }) {
  const [courses, setCourses] = useState(null);
  const [query, setQuery] = useState('');
  const [topic, setTopic] = useState('Todos');
  const [error, setError] = useState('');

  useEffect(() => { api.catalog().then((d) => setCourses(d.courses)).catch((e) => setError(e.message)); }, [version]);

  const topics = useMemo(() => ['Todos', ...new Set((courses ?? []).map((c) => c.topic))], [courses]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (courses ?? []).filter((c) =>
      (topic === 'Todos' || c.topic === topic) &&
      (!q || `${c.title} ${c.topic}`.toLowerCase().includes(q)));
  }, [courses, query, topic]);

  if (!courses) return <p className="text-ink-soft">{error || 'Carregando…'}</p>;

  const hot = filtered.filter((c) => !c.locked && !c.completed);
  const next = filtered.filter((c) => c.locked);

  return (
    <div className="space-y-7">
      <section className="rounded-[18px] bg-brand-hero p-7 text-white shadow-sm">
        <p className="text-[9px] font-semibold uppercase tracking-wider text-white/90">Um mundo de descobertas</p>
        <h1 className="mt-2.5 text-[26px] font-extrabold">Qual desafio você quer encarar hoje?</h1>
        <label className="mt-4 flex max-w-[520px] items-center gap-2.5 rounded-xl bg-white px-4 py-3 text-ink-soft">
          <Search size={18} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Busque por loops, bugs, HTML…"
                 aria-label="Buscar cursos" className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-ink-soft" />
        </label>
        <div className="mt-4 flex flex-wrap gap-2">
          {topics.map((t) => (
            <button key={t} onClick={() => setTopic(t)} aria-pressed={topic === t}
                    className={`rounded-full px-3.5 py-1.5 text-[11px] font-semibold ${topic === t ? 'bg-white text-brand-700' : 'bg-white/20 text-white hover:bg-white/30'}`}>
              {t}
            </button>
          ))}
        </div>
      </section>
      {error && <p role="alert" className="text-xs font-semibold text-red-600">{error}</p>}
      {filtered.length === 0 && <p className="text-sm text-ink-soft">Não achei nada com esse nome. Tenta outra palavra?</p>}

      {hot.length > 0 && (
        <Section title="Bombando no Codiguin" sub="Os mais escolhidos pela turma" tinted>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{hot.map((c) => <CourseCard key={c.id} c={c} />)}</div>
        </Section>
      )}
      {next.length > 0 && (
        <Section title="Próximos desafios" sub="O que vem por aí na sua trilha" tinted>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{next.map((c) => <CourseCard key={c.id} c={c} />)}</div>
        </Section>
      )}
    </div>
  );
}
