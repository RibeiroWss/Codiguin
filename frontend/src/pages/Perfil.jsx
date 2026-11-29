import { useEffect, useState } from 'react';
import { Check, Clock, Flame, Lock, Star, Target, Trophy, Zap } from 'lucide-react';
import { api } from '../api.js';
import Section from '../components/Section.jsx';
import { Avatar } from '../components/Avatars.jsx';
import { ShopArt } from '../components/ShopArt.jsx';
import { ACH_COLORS, ACH_ICONS } from '../components/icons.js';
import { THEMES } from '../components/CourseCard.jsx';

const formatTime = (min) => (min >= 60 ? `${Math.floor(min / 60)}h ${String(min % 60).padStart(2, '0')}min` : `${min} min`);
const ago = (d) => (d === 0 ? 'Hoje' : d === 1 ? 'Ontem' : `Há ${d} dias`);
const since = (iso) => new Date(iso).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });

// Meu perfil: junta num lugar só tudo o que o perfil já tem
export default function Perfil({ version, onReward }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(null);

  useEffect(() => {
    Promise.all([api.me(), api.progress(), api.achievements(), api.catalog(), api.shop(), api.profile()])
      .then(([me, progress, achievements, catalog, shop, profile]) => setData({ me, progress, achievements, catalog, shop, profile }))
      .catch((e) => setError(e.message));
  }, [version]);

  if (!data) return <p className="text-ink-soft">{error || 'Carregando…'}</p>;
  const { me, progress, achievements, catalog, shop, profile } = data;

  const done = catalog.courses.filter((c) => c.completed);
  const going = catalog.courses.filter((c) => c.enrolled && !c.completed);
  const avatars = shop.items.filter((i) => i.kind === 'avatar' && i.owned);
  const trophiesOwned = shop.items.filter((i) => i.kind === 'trophy' && i.owned);
  const pct = Math.round((progress.xpInLevel / progress.levelSize) * 100);

  async function equip(item) {
    setBusy(item.id); setError('');
    try { await api.equipItem(item.id); onReward({}); } catch (e) { setError(e.message); }
    finally { setBusy(null); }
  }

  const numbers = [
    [Zap, 'XP total', me.xp.toLocaleString('pt-BR'), `${me.balance.toLocaleString('pt-BR')} XP para gastar`],
    [Flame, 'Sequência', `${progress.stats.streak} ${progress.stats.streak === 1 ? 'dia' : 'dias'}`, 'seguidos codando'],
    [Clock, 'Tempo de código', formatTime(progress.stats.totalMinutes), `${formatTime(progress.stats.weekMinutes)} nesta semana`],
    [Target, 'Desafios da semana', profile.challengesSolved, profile.challengesSolved === 1 ? 'acertado' : 'acertados'],
  ];

  return (
    <div className="space-y-7">
      {/* Cartão do perfil */}
      <div className="cg-pgh">
        <div className="flex min-w-0 items-center gap-4 sm:gap-5">
          <span className="grid h-20 w-20 flex-none place-items-center overflow-hidden rounded-3xl bg-white shadow-sm sm:h-24 sm:w-24">
            <Avatar id={me.avatar} className="h-16 w-16 sm:h-20 sm:w-20" />
          </span>
          <div className="min-w-0">
            <h1 className="truncate text-[24px] font-extrabold leading-tight sm:text-[28px]">{me.name}</h1>
            <p className="mt-1 text-[13px] text-ink-soft">{me.title} · codando desde {since(profile.memberSince)}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <span className="cg-chip">Nível {me.level}</span>
              <span className="cg-chip g">{done.length} {done.length === 1 ? 'curso concluído' : 'cursos concluídos'}</span>
              <span className="cg-chip o">{achievements.earnedCount} de {achievements.total} troféus</span>
            </div>
          </div>
        </div>
        <div className="w-full sm:w-[220px]">
          <div className="flex justify-between text-[11px] text-ink-soft">
            <span>{progress.xpInLevel}/{progress.levelSize} XP</span><b className="text-brand-600">{pct}%</b>
          </div>
          <div className="mt-1.5 h-2 rounded-full bg-white"><div className="h-full rounded-full bg-brand-500" style={{ width: `${pct}%` }} /></div>
          <p className="mt-1.5 text-[11px] text-ink-soft">Faltam {progress.xpToNext} XP para o nível {me.level + 1}</p>
        </div>
      </div>

      {/* Números */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {numbers.map(([Icon, label, value, hint]) => (
          <div key={label} className="cg-card flex h-full flex-col p-4 sm:p-5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-100 text-brand-600"><Icon size={18} /></span>
            <p className="mt-3 text-[11px] text-ink-soft">{label}</p>
            <p className="mt-0.5 text-2xl font-extrabold sm:text-[26px]">{value}</p>
            <p className="mt-auto pt-1 text-[11px] text-ink-soft">{hint}</p>
          </div>
        ))}
      </div>

      {/* Cursos */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Section title="Cursos concluídos" sub="Trilhas que você terminou"
          right={<span className="cg-chip g">{done.length}</span>}>
          {done.length === 0 && <p className="text-sm text-ink-soft">Termine sua primeira trilha e ela aparece aqui.</p>}
          <ul className="space-y-3">
            {done.map((c) => <CourseRow key={c.id} c={c} stars={profile.courseStars[c.id] ?? 0} />)}
          </ul>
        </Section>
        <Section title="Cursos em andamento" sub="Continue de onde parou"
          right={<span className="cg-chip">{going.length}</span>}>
          {going.length === 0 && <p className="text-sm text-ink-soft">Nenhum curso em andamento. Que tal <a href="#/explorar" className="font-semibold text-brand-600">explorar</a>?</p>}
          <ul className="space-y-3">
            {going.map((c) => <CourseRow key={c.id} c={c} stars={profile.courseStars[c.id] ?? 0} />)}
          </ul>
        </Section>
      </div>

      {/* Conquistas */}
      <Section title="Conquistas" sub="Os troféus que você ganhou (os apagados ainda faltam)"
        right={<a href="#/conquistas" className="text-xs font-semibold text-brand-600">Ver todas</a>}>
        <ul className="grid grid-cols-3 gap-4 sm:grid-cols-4 lg:grid-cols-6">
          {achievements.items.map((a) => {
            const Icon = ACH_ICONS[a.icon] ?? Trophy;
            return (
              <li key={a.id} className={`flex flex-col items-center gap-2 text-center ${a.earned ? '' : 'opacity-45 grayscale'}`} title={a.description}>
                <span className={`relative grid h-[52px] w-[52px] place-items-center rounded-2xl ${a.earned ? ACH_COLORS[a.theme] ?? ACH_COLORS.purple : 'bg-slate-200 text-slate-500'}`}>
                  <Icon size={22} strokeWidth={1.7} />
                  {!a.earned && <Lock size={12} className="absolute -bottom-1 -right-1 rounded-full bg-white p-0.5 text-slate-500" />}
                </span>
                <span className="text-[11px] font-semibold leading-tight">{a.name}</span>
              </li>
            );
          })}
        </ul>
      </Section>

      {/* Itens e atividade */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Section title="Meus avatares" sub="Toque em um para usar"
          right={<a href="#/loja" className="text-xs font-semibold text-brand-600">Ir à loja</a>}>
          <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4">
            {avatars.map((item) => {
              const on = item.equipped;
              return (
                <li key={item.id}>
                  <button type="button" disabled={on || busy === item.id} onClick={() => equip(item)}
                          aria-pressed={on} title={on ? 'Em uso' : `Usar ${item.name}`}
                          className={`flex w-full flex-col items-center gap-1.5 rounded-2xl border-2 p-2 text-center transition ${on ? 'border-brand-500 bg-brand-50' : 'border-transparent hover:border-brand-200 hover:bg-slate-50'}`}>
                    <span className="relative">
                      <ShopArt slug={item.slug} size={64} icon={46} codiguin={<Avatar id="codiguin" className="h-[46px] w-[46px]" />} />
                      {on && <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-brand-500 text-white"><Check size={12} /></span>}
                    </span>
                    <span className="text-[11px] font-semibold leading-tight">{item.name}</span>
                    <span className="text-[10px] text-ink-soft">{on ? 'Em uso' : busy === item.id ? 'Trocando…' : 'Usar'}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          {trophiesOwned.length > 0 && (
            <>
              <p className="mb-2 mt-5 text-[11px] font-bold uppercase text-ink-soft">Troféus de enfeite</p>
              <ul className="flex flex-wrap gap-3">
                {trophiesOwned.map((t) => <li key={t.id} title={t.name}><ShopArt slug={t.slug} size={48} icon={34} /></li>)}
              </ul>
            </>
          )}
        </Section>

        <Section title="Atividade recente" sub="O que você fez por último">
          {progress.recent.length === 0 && <p className="text-sm text-ink-soft">Faça sua primeira lição e ela aparece aqui.</p>}
          {progress.recent.map((r, i) => (
            <div key={i} className="flex justify-between gap-4 border-t border-[#E3E7F1] py-2.5 text-xs first:border-t-0 first:pt-0">
              <span>{r.label}</span>
              <span className="shrink-0 text-ink-soft">{ago(r.daysAgo)} · +{r.xp} XP</span>
            </div>
          ))}
        </Section>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}

function CourseRow({ c, stars }) {
  const t = THEMES[c.theme] ?? THEMES.purple;
  const max = c.totalLessons * 3;
  return (
    <li>
      <a href={`#/curso/${c.id}`} className="cg-lift flex items-center gap-3 rounded-2xl border border-[#D6DBE9] bg-white p-3">
        <span className={`grid h-11 w-11 flex-none place-items-center rounded-xl text-[22px] ${t.banner}`} aria-hidden="true">{c.emoji}</span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-bold">{c.title}</p>
          <div className="mt-1.5 h-1.5 rounded-full bg-slate-100"><div className={`h-full rounded-full ${t.bar}`} style={{ width: `${c.progress}%` }} /></div>
          <p className="mt-1 flex items-center justify-between text-[10px] text-ink-soft">
            <span>{c.lessonsDone} de {c.totalLessons} lições</span>
            <span className="flex items-center gap-0.5 font-semibold text-amber-600"><Star size={11} fill="currentColor" /> {stars}/{max}</span>
          </p>
        </div>
      </a>
    </li>
  );
}
