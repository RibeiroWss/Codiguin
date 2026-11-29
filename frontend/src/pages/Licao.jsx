import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Check, ChevronDown, Flame, Lightbulb, X, Zap } from 'lucide-react';
import { api } from '../api.js';
import { go } from '../router.js';
import { Avatar } from '../components/Avatars.jsx';
import Heart, { fmtLives } from '../components/Heart.jsx';
import Rich from '../components/Rich.jsx';
import ChatBubble from '../components/ChatBubble.jsx';
import FeedbackChat from '../components/FeedbackChat.jsx';
import { celebrate } from '../celebrate.js';

const LETTERS = ['A', 'B', 'C'];
const Star = ({ on, size = 22 }) => <span style={{ color: on ? '#F59E0B' : '#CBD2E6', fontSize: size, lineHeight: 1 }}>★</span>;

function Hearts({ lives, max = 3, size = 24 }) {
  return (
    <div className="flex items-center gap-0.5" aria-label={`${fmtLives(lives)} de ${max} vidas`}>
      {Array.from({ length: max }, (_, i) => <Heart key={i} size={size} v={lives >= i + 1 ? 1 : lives >= i + 0.5 ? 0.5 : 0} />)}
    </div>
  );
}

// Número que conta de 0 até o valor (quem pediu "menos movimento" vê direto o valor final)
function CountUp({ to, delay = 0, duration = 900 }) {
  const [n, setN] = useState(0);
  const raf = useRef(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !to) { setN(to); return undefined; }
    const timer = setTimeout(() => {
      const start = performance.now();
      const tick = (t) => {
        const k = Math.min((t - start) / duration, 1);
        setN(Math.round(to * (1 - (1 - k) ** 3)));
        if (k < 1) raf.current = requestAnimationFrame(tick);
      };
      raf.current = requestAnimationFrame(tick);
    }, delay);
    return () => { clearTimeout(timer); cancelAnimationFrame(raf.current); };
  }, [to, delay, duration]);
  return n;
}

// Atraso de cada parte da tela de conclusão (entra uma depois da outra)
const at = (s) => ({ '--d': `${s}s` });

function Confetti() {
  const colors = ['#7C3AED', '#F59E0B', '#059669', '#EF4444', '#3B82F6'];
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 h-[300px] overflow-hidden" aria-hidden="true">
      {Array.from({ length: 28 }, (_, i) => (
        <i key={i} className="cg-cf" style={{ left: `${(i * 37) % 100}%`, background: colors[i % 5], animationDelay: `${(i % 9) * 0.35}s`, animationDuration: `${3 + (i % 4)}s` }} />
      ))}
    </div>
  );
}

export default function Licao({ params, me, onReward }) {
  const { id, pos } = params;
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [choice, setChoice] = useState(null);
  const [result, setResult] = useState(null); // resposta do servidor
  const [lives, setLives] = useState(3);
  const [missions, setMissions] = useState(false);
  const [busy, setBusy] = useState(false);
  const [finished, setFinished] = useState(null);

  // /curso/3/licao (sem número) abre a próxima lição do curso
  useEffect(() => {
    if (pos) return;
    api.course(id).then((c) => go(`/curso/${id}/licao/${c.nextPosition ?? 1}`)).catch((e) => setError(e.message));
  }, [id, pos]);

  const load = () => {
    if (!pos) return;
    setChoice(null); setResult(null); setFinished(null);
    api.lesson(id, pos).then((d) => { setData(d); setLives(d.lives); }).catch((e) => setError(e.message));
  };
  useEffect(load, [id, pos]); // eslint-disable-line react-hooks/exhaustive-deps

  const wrong = result && !result.correct;
  const right = result?.correct;
  const outOfLives = wrong && result.outOfLives;

  const missionList = useMemo(() => {
    const perfect = right ? result.mistakes === 0 : lives === 3;
    return [
      { label: 'Acertar de primeira', done: perfect && Boolean(right) },
      { label: 'Terminar com vidas sobrando', done: Boolean(right) && lives > 0 },
      { label: 'Concluir a lição', done: Boolean(right) },
    ];
  }, [right, result, lives]);

  // A tela de conclusão começa do topo, para as estrelas aparecerem
  useEffect(() => { if (finished) window.scrollTo(0, 0); }, [finished]);

  if (error) {
    return (
      <div className="mx-auto max-w-[520px] p-10 text-center">
        <p className="text-red-600">{error}</p>
        <a href={`#/curso/${id}`} className="cg-btn mt-6">Voltar ao curso</a>
      </div>
    );
  }
  if (!data) return <p className="p-10 text-ink-soft">Carregando…</p>;

  const { lesson, course } = data;
  const total = course.totalLessons;

  async function verify() {
    if (choice == null || busy || result) return;
    setBusy(true);
    try {
      const r = await api.answerLesson(id, lesson.position, choice);
      setResult(r);
      setLives(r.lives);
      if (r.correct) { celebrate('small'); onReward(r); }
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }

  const optionClass = (i) => {
    if (!result) return choice === i ? 'sel' : '';
    if (right) return i === choice ? 'ok' : 'dim';
    return i === choice ? 'bad' : 'dim';
  };

  /* ---------- Tela de lição concluída ---------- */
  if (finished) {
    const f = finished;
    return (
      <div className="cg-fin relative min-h-screen overflow-x-hidden bg-canvas">
        <Confetti />
        <div className="relative mx-auto max-w-[760px] px-4 py-10 text-center sm:px-6 sm:py-12">
          <div className="flex justify-center gap-3" aria-label={`${f.stars} de 3 estrelas`}>
            {[1, 2, 3].map((n) => (
              <span key={n} className={`cg-star ${n <= f.stars ? 'on' : 'off'}`} style={at(0.15 + (n - 1) * 0.3)}>
                <Star on={n <= f.stars} size={64} />
              </span>
            ))}
          </div>
          <h1 className="cg-in cg-rise mt-4 text-[28px] font-extrabold sm:text-[32px]" style={at(1.05)}>{f.completedCourse ? 'Curso concluído!' : 'Lição concluída!'}</h1>
          <p className="cg-in mt-1 text-sm text-ink-soft" style={at(1.2)}>{lesson.title}</p>

          <div className="mt-7 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:gap-3.5">
            <div className="cg-tile cg-in cg-popin" style={at(1.35)}><b className="text-emerald-700">+<CountUp to={f.replay ? 0 : f.xpGained} delay={1450} /> XP</b><span>{f.replay ? 'Lição repetida' : 'XP ganho'}</span></div>
            <div className="cg-tile cg-in cg-popin" style={at(1.45)}><b>{f.stars}/3</b><span>estrelas</span></div>
            <div className="cg-tile cg-in cg-popin" style={at(1.55)}><b>{f.mistakes}</b><span>{f.mistakes === 1 ? 'erro corrigido' : 'erros corrigidos'}</span></div>
            <div className="cg-tile cg-in cg-popin" style={at(1.65)}><b>{f.minutes}/{f.dailyGoal}</b><span>min hoje</span></div>
          </div>

          <div className="mt-5 grid gap-4 text-left sm:grid-cols-2">
            <div className="cg-sx cg-in p-5" style={at(1.85)}>
              <p className="text-[11px] font-bold uppercase text-ink-soft">Seu nível</p>
              <p className="mt-1 text-2xl font-extrabold">Nível {f.level}{f.leveledUp && <span className="cg-chip g ml-2 align-middle">Subiu!</span>}</p>
              <div className="mt-3 h-2 rounded-full bg-slate-100"><div className="h-full rounded-full bg-brand-500" style={{ width: `${(f.xpInLevel / f.levelSize) * 100}%`, animationDelay: '2.1s' }} /></div>
              <p className="mt-2 text-[11px] text-ink-soft">{f.xpInLevel}/{f.levelSize} XP neste nível</p>
            </div>
            <div className="cg-sx cg-in p-5" style={at(1.95)}>
              <p className="text-[11px] font-bold uppercase text-ink-soft">{course.title}</p>
              <p className="mt-1 text-2xl font-extrabold">{f.lessonsDone} de {f.totalLessons}</p>
              <div className="mt-3 h-2 rounded-full bg-slate-100"><div className="h-full rounded-full bg-emerald-600" style={{ width: `${(f.lessonsDone / f.totalLessons) * 100}%`, animationDelay: '2.2s' }} /></div>
              <p className="mt-2 text-[11px] text-ink-soft">{f.completedCourse ? 'Trilha completa!' : 'lições concluídas'}</p>
            </div>
          </div>

          <div className="cg-ai cg-in cg-slide mt-4 text-left" style={at(2.25)}>
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center overflow-hidden rounded-xl bg-brand-100"><Avatar id="codiguin" className="h-9 w-9" /></span>
              <b className="text-sm">O que o Codiguin IA notou</b>
            </div>
            <p><Rich text={f.summary} /></p>
          </div>

          <div className="cg-in mt-7 flex flex-wrap justify-center gap-3" style={at(2.5)}>
            <a href={`#/curso/${id}`} className="cg-btn g">Voltar ao curso</a>
            {f.nextPosition
              ? <a href={`#/curso/${id}/licao/${f.nextPosition}`} className="cg-btn">Próxima lição <ArrowRight size={14} /></a>
              : <a href="#/conquistas" className="cg-btn">Ver conquistas <ArrowRight size={14} /></a>}
          </div>
        </div>
      </div>
    );
  }

  /* ---------- Tela da lição ---------- */
  const message = lives === 3 ? 'Você está com todas as vidas. Cada erro tira só meia vida.'
    : lives === 2.5 ? 'Você perdeu meia vida. Ainda dá tempo de acertar!'
    : lives > 0 ? 'Cuidado: restam poucas vidas. Respire e releia com calma.' : 'As vidas acabaram. Vamos tentar de novo?';
  const nextAfterSkip = data.replay && lesson.position < total ? `#/curso/${id}/licao/${lesson.position + 1}` : `#/curso/${id}`;
  // Mensagem motivacional (fixa, nunca gerada pela IA): muda conforme o momento da lição
  const bubbleText = outOfLives ? 'Tudo bem, todo mundo tropeça. Vamos recomeçar com as vidas cheias, você consegue!'
    : wrong ? 'Errar faz parte de aprender! Respira fundo, leia de novo e tente outra vez. Você está quase lá!'
    : right ? 'Uhul! Você mandou muito bem. Estou orgulhoso de você!'
    : 'Leia com calma e escolha a alternativa que você acha certa. Eu estou aqui com você!';

  return (
    <div className="min-h-screen bg-canvas">
      <ChatBubble lesson={{ courseId: Number(id), position: lesson.position }} />
      <header className="cg-fh">
        <a href={`#/curso/${id}`} className="x" aria-label="Sair da lição"><X size={20} /></a>
        <div className="cg-steps" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={lesson.position - 1}>
          {Array.from({ length: total }, (_, i) => <i key={i} className={i + 1 < lesson.position || (right && i + 1 === lesson.position) ? 'd' : i + 1 === lesson.position ? 'c' : ''} />)}
        </div>
        <span className="cg-chip o"><Flame size={12} /> {data.streak}</span>
        <span className="cg-chip"><Zap size={12} /> {(me.balance ?? me.xp).toLocaleString('pt-BR')} XP</span>
      </header>

      <div className="cg-fw">
        <p className="mb-3 text-[11px] font-bold uppercase tracking-wide text-ink-soft">{course.emoji} {course.title} · Lição {lesson.position} de {total}</p>
        <div className="cg-lw">
          <section className="cg-sx l p-7">
            <h1 className="text-[22px] font-extrabold">{lesson.title}</h1>
            <p className="mt-2 text-[14px] leading-relaxed text-ink/90"><Rich text={lesson.intro} /></p>
            {lesson.code && <pre className="cg-code">{lesson.code}</pre>}
            <h2 className="mt-6 text-[16px] font-bold">{lesson.prompt}</h2>
            <div className="mt-3 grid gap-2.5" role="radiogroup" aria-label="Alternativas">
              {lesson.options.map((o, i) => (
                <button key={i} role="radio" aria-checked={choice === i} disabled={Boolean(result && right)}
                        onClick={() => { if (!result) setChoice(i); }}
                        className={`cg-opt ${optionClass(i)}`}>
                  <b>{LETTERS[i]}</b> {o}
                </button>
              ))}
            </div>
          </section>

          <aside className="a space-y-4">
            <div className="relative">
              <button onClick={() => setMissions((m) => !m)} aria-expanded={missions}
                      className="cg-sx flex w-full items-center justify-between px-5 py-3.5 text-[14px] font-bold">
                <span className="flex items-center gap-2"><Lightbulb size={16} className="text-amber-500" /> Missões da lição</span>
                <span className="flex items-center gap-2"><span className="cg-chip g">{missionList.filter((m) => m.done).length}/3</span><ChevronDown size={16} className={missions ? 'rotate-180' : ''} /></span>
              </button>
              {missions && (
                <div className="cg-pop">
                  {missionList.map((m) => (
                    <div key={m.label} className={`cg-qs ${m.done ? 'd' : ''}`}><span>{m.done && <Check size={13} strokeWidth={3} />}</span>{m.label}</div>
                  ))}
                </div>
              )}
            </div>

            <div className="cg-sx p-5">
              <div className="flex items-center justify-between">
                <b className="text-sm">Suas vidas</b>
                <span className="cg-chip o">{fmtLives(lives)} de 3</span>
              </div>
              <div className="mt-3"><Hearts lives={lives} /></div>
              <p className="mt-3 text-[12px] text-ink-soft">{message}</p>
            </div>

            <div className="cg-sx p-5">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center overflow-hidden rounded-xl bg-brand-100"><Avatar id="codiguin" className="h-9 w-9" /></span>
                <div><b className="block text-sm">Codiguin</b><small className="text-[11px] font-semibold text-emerald-600">● online agora</small></div>
              </div>
              <p className="mt-3 rounded-2xl rounded-tl-sm bg-[#F3ECFF] px-4 py-3 text-[13px] leading-relaxed"><Rich text={bubbleText} /></p>
              <small className="mt-1.5 block text-[10px] text-ink-soft">Codiguin · agora</small>
            </div>
          </aside>
          {/* Resposta: no celular vem logo depois da lição, antes das vidas e missões */}
        {result ? (
          <div className={`cg-fbk f  ${right ? 'ok' : 'bad'}`} role="status">
            <div className="st">
              <span className="big2">{right ? <Check size={32} strokeWidth={3.4} /> : <X size={32} strokeWidth={3.4} />}</span>
              <h2>{right ? 'Mandou bem!' : outOfLives ? 'Acabaram as vidas' : 'Quase lá!'}</h2>
              {right && <b className="text-sm text-emerald-700">{result.replay ? 'Lição repetida' : `+${result.xpGained} XP`}</b>}
              {wrong && !outOfLives && <b className="text-sm text-red-700">Sobraram {fmtLives(lives)} vidas</b>}
            </div>
            <div>
              <FeedbackChat courseId={id} position={lesson.position}
                feedback={outOfLives ? 'Sem problemas, errar faz parte. Vamos recomeçar a lição com as vidas cheias e você vai conseguir!' : result.feedback}
                canAsk={!outOfLives} canHelp={Boolean(wrong)} />
              <div className="mt-4 flex flex-wrap gap-3">
                {right && <button className="cg-btn" onClick={() => setFinished(result)}>Continuar <ArrowRight size={14} /></button>}
                {wrong && !outOfLives && (
                  <>
                    <button className="cg-btn" onClick={() => { setResult(null); setChoice(null); }}>Tentar de novo</button>
                  </>
                )}
                {outOfLives && <button className="cg-btn" onClick={load}>Recomeçar a lição</button>}
              </div>
            </div>
          </div>
        ) : (
          <div className="f flex items-center gap-3">
            <button className="cg-btn" disabled={choice == null || busy} onClick={verify}>Verificar</button>
            <a href={nextAfterSkip} className="cg-btn g">Pular</a>
          </div>
        )}
        </div>
      </div>
    </div>
  );
}
