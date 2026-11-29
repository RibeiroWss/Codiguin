import { useEffect, useState } from 'react';
import { api } from '../api.js';
import Section, { PageBanner } from '../components/Section.jsx';

const DAYS = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'];
const BAR_COLORS = ['bg-brand-500', 'bg-emerald-600', 'bg-indigo-600'];
const SKILL_LABELS = {
  Algoritmos: 'Algoritmos (passo a passo)', 'Variáveis': 'Variáveis (caixinhas)', 'Condições': 'Condições (se / senão)',
  'Repetição': 'Repetição (loops)', 'Depuração': 'Depuração (bugs)', 'Funções': 'Funções (receitas)',
  Listas: 'Listas (dados)', Projeto: 'Projetos (jogos)', HTML: 'HTML (sites)',
};

const formatTime = (min) => (min >= 60 ? `${Math.floor(min / 60)}h ${String(min % 60).padStart(2, '0')}min` : `${min} min`);
const ago = (d) => (d === 0 ? 'Hoje' : d === 1 ? 'Ontem' : `Há ${d} dias`);

export default function Progresso({ version }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => { api.progress().then(setData).catch((e) => setError(e.message)); }, [version]);

  if (!data) return <p className="text-ink-soft">{error || 'Carregando…'}</p>;

  const { stats } = data;
  const top = Math.max(data.goal, ...data.week.map((d) => d.minutes));
  const cards = [
    ['XP total', data.xp.toLocaleString('pt-BR'), `Nível ${data.level}`],
    ['Sequência', `${stats.streak} dias`, 'Continue codando todo dia!'],
    ['Lições vencidas', stats.lessonsDone, `em ${stats.coursesStarted} cursos`],
    ['Tempo de código', formatTime(stats.totalMinutes), `${formatTime(stats.weekMinutes)} nesta semana`],
  ];
  const pct = Math.round((data.xpInLevel / data.levelSize) * 100);

  return (
    <div className="space-y-7">
      <PageBanner title="Meu progresso" sub="Olha só o tanto que você já codou!"
        right={<span className="cg-chip">Nível {data.level} · {data.title}</span>} />

      <Section title="Seus números" sub="Tudo o que você já conquistou" flush>
        <div className="grid divide-y divide-[#E3E7F1] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {cards.map(([label, value, hint]) => (
            <div key={label} className="px-6 py-5">
              <p className="text-[11px] text-ink-soft">{label}</p>
              <p className="mt-1.5 text-3xl font-extrabold">{value}</p>
              <p className="mt-1 text-[11px] text-ink-soft">{hint}</p>
            </div>
          ))}
        </div>
      </Section>

      <div className="grid items-start gap-5 lg:grid-cols-[1.6fr_1fr]">
        <Section title="Sua semana de código" sub={`Meta diária: ${data.goal} min`}>
          <div className="flex h-[170px] items-end gap-3.5">
            {data.week.map((d, i) => (
              <div key={d.day} className="flex flex-1 flex-col items-center justify-end gap-1.5 text-[10px] text-ink-soft">
                <span>{d.minutes} min</span>
                <i className={`w-full rounded-t-lg ${d.isToday ? 'bg-brand-200' : 'bg-brand-500'}`}
                   style={{ height: `${Math.max((d.minutes / top) * 130, 4)}px` }} />
                {DAYS[i]}
              </div>
            ))}
          </div>
        </Section>

        <Section title="Seu nível" sub={`Título: ${data.title}`}>
          <p className="text-3xl font-extrabold">Nível {data.level}</p>
          <div className="mt-4 flex justify-between text-[10px] text-ink-soft">
            <span>{data.xpInLevel} / {data.levelSize} XP neste nível</span><b className="text-brand-600">{pct}%</b>
          </div>
          <div className="mt-1.5 h-1.5 rounded-full bg-slate-100"><div className="h-full rounded-full bg-brand-500" style={{ width: `${pct}%` }} /></div>
          <p className="mt-3 text-[11px] text-ink-soft">Faltam {data.xpToNext} XP para o nível {data.level + 1}. Quase lá!</p>
        </Section>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-2">
        <Section title="Seus superpoderes" sub="O quanto você já dominou de cada assunto">
          {data.skills.map((s, i) => (
            <div key={s.topic} className="mb-4 last:mb-0">
              <div className="flex justify-between text-xs">
                <span className={`font-semibold ${s.locked ? 'text-ink-soft' : ''}`}>{SKILL_LABELS[s.topic] ?? s.topic}{s.locked ? ' (bloqueado)' : ''}</span>
                <b className="text-ink-soft">{s.progress}%</b>
              </div>
              <div className="mt-1.5 h-1.5 rounded-full bg-slate-100"><div className={`h-full rounded-full ${BAR_COLORS[i % 3]}`} style={{ width: `${s.progress}%` }} /></div>
            </div>
          ))}
        </Section>

        <Section title="Últimas missões" sub="O que você fez por último">
          {data.recent.length === 0 && <p className="text-sm text-ink-soft">Faça sua primeira lição e ela aparece aqui.</p>}
          {data.recent.map((r, i) => (
            <div key={i} className="flex justify-between gap-4 border-t border-[#E3E7F1] py-2.5 text-xs first:border-t-0 first:pt-0">
              <span>{r.label}</span>
              <span className="shrink-0 text-ink-soft">{ago(r.daysAgo)} · +{r.xp} XP</span>
            </div>
          ))}
        </Section>
      </div>
    </div>
  );
}
