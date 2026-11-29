import { useEffect, useState } from 'react';
import { api } from '../api.js';
import Hero from '../components/Hero.jsx';
import StreakCard from '../components/StreakCard.jsx';
import Courses from '../components/Courses.jsx';
import Challenge from '../components/Challenge.jsx';
import Trophies from '../components/Trophies.jsx';

export default function Painel({ version, onReward }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => { api.dashboard().then(setData).catch((e) => setError(e.message)); }, [version]);

  if (error) return <p className="text-red-600">Ops, não deu para carregar: {error}</p>;
  if (!data) return <p className="text-ink-soft">Carregando…</p>;

  const firstName = data.user.name.split(' ')[0];
  const date = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }).replace(/-feira/, '');

  return (
    <div className="space-y-7">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-extrabold leading-tight">Oi, {firstName}! Bora codar?</h1>
          <p className="mt-1 text-sm text-ink-soft">Pequenos codiguinhos hoje, grandes programas amanhã</p>
        </div>
        <span className="hidden pt-3 text-[11px] font-medium uppercase tracking-wide text-ink-soft sm:block">{date}</span>
      </div>

      <div className="grid items-stretch gap-5 lg:grid-cols-[1fr_340px]">
        <Hero featured={data.featured}
              minutesLeft={Math.max(data.streak.goal - data.streak.todayMinutes, 0)} />
        <StreakCard streak={data.streak} />
      </div>

      <Courses initial={data.courses} />

      <div className="grid items-start gap-5 lg:grid-cols-[1.25fr_1fr]">
        <Challenge challenge={data.challenge} onSolved={onReward} />
        <Trophies trophies={data.trophies} />
      </div>
    </div>
  );
}
