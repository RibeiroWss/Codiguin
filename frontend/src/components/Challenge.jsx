import { useState } from 'react';
import { ArrowRight, Clock, Star, Zap } from 'lucide-react';
import { api } from '../api.js';
import Section from './Section.jsx';
import { celebrate } from '../celebrate.js';

export default function Challenge({ challenge, onSolved }) {
  const [open, setOpen] = useState(false);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState(null);

  if (!challenge) return null;

  async function submit(e) {
    e.preventDefault();
    const res = await api.answerChallenge(challenge.id, answer);
    setFeedback(res.correct ? `Isso! +${res.xpGained} XP` : 'Quase! Tente de novo.');
    if (res.correct) { celebrate('small'); onSolved(res); }
  }

  return (
    <Section title="O nosso desafio semanal chegou!" flush>
      <div className="grid md:grid-cols-2">
        <div className="flex flex-col justify-center p-6">
          <span className="flex w-fit items-center gap-1.5 rounded-md bg-orange-100 px-2.5 py-1 text-[9px] font-bold uppercase text-orange-700">
            <Zap size={11} /> Desafio da semana
          </span>
          <h3 className="mt-4 text-[22px] font-extrabold leading-tight">{challenge.title}</h3>
          <p className="mt-2 text-xs text-ink-soft">{challenge.description}</p>
          <div className="mt-4 flex items-center gap-5 text-[11px] text-ink-soft">
            <span className="flex items-center gap-1.5"><Clock size={14} /> {challenge.minutes} min</span>
            <span className="flex items-center gap-1.5 font-semibold text-orange-700"><Star size={14} /> +{challenge.xp} XP</span>
          </div>
          <button onClick={() => setOpen(true)} disabled={challenge.done}
                  className="mt-5 flex w-fit items-center gap-6 rounded-lg bg-brand-500 px-4 py-2.5 text-xs font-bold text-white disabled:opacity-60">
            {challenge.done ? 'Desafio feito!' : 'Aceitar o desafio'} <ArrowRight size={14} />
          </button>
        </div>

        <div className="flex flex-col items-center justify-center border-t border-[#C9CFE3] bg-orange-50 p-4 md:border-l md:border-t-0">
          <p className="text-[10px] font-bold uppercase tracking-wide text-amber-800">Qual é o próximo?</p>
          <div className="mt-4 flex items-center gap-2">
            {challenge.sequence.map((n) => (
              <span key={n} className="grid h-[46px] w-[46px] place-items-center rounded-xl bg-white text-xl font-bold text-amber-900 shadow-sm">{n}</span>
            ))}
            {open && !challenge.done ? (
              <form onSubmit={submit}>
                <input autoFocus type="number" value={answer} onChange={(e) => setAnswer(e.target.value)} aria-label="Sua resposta"
                       className="h-[46px] w-[46px] rounded-xl border-2 border-dashed border-orange-300 bg-orange-100 text-center text-xl font-bold text-amber-900 outline-none" />
              </form>
            ) : (
              <span className="grid h-[46px] w-[46px] place-items-center rounded-xl border-2 border-dashed border-orange-300 bg-orange-100 text-xl font-bold text-amber-900">
                {challenge.done ? challenge.sequence.at(-1) * 2 : '?'}
              </span>
            )}
          </div>
          <p className="mt-5 text-[11px] text-amber-800">{feedback ?? 'Um quebra-cabeça novo, toda semana.'}</p>
        </div>
      </div>
    </Section>
  );
}
