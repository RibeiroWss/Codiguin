import { useState } from 'react';
import { ArrowRight, Check, CircleHelp, Copy, ShieldCheck, Star } from 'lucide-react';
import { api } from '../api.js';
import { AVATAR_OPTIONS, Avatar, RobotHero } from './Avatars.jsx';
import Logo from './Logo.jsx';

const MAX = 20;
const field = 'w-full rounded-xl border border-slate-300 px-4 py-3.5 text-sm outline-none placeholder:text-ink-soft focus:border-brand-500 focus:ring-2 focus:ring-brand-200';

export default function Login({ onEnter }) {
  const [mode, setMode] = useState('register'); // 'register' | 'login'
  const [nickname, setNickname] = useState('');
  const [password, setPassword] = useState('');
  const [avatar, setAvatar] = useState('codiguin');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [created, setCreated] = useState(null); // { token, password, user }
  const [copied, setCopied] = useState(false);

  const isLogin = mode === 'login';

  async function run(request, onSuccess = (r) => onEnter(r.token)) {
    setBusy(true);
    setError('');
    try { onSuccess(await request()); }
    catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!nickname.trim()) return setError('Digite um apelido para começar.');
    if (isLogin) {
      if (!password.trim()) return setError('Digite sua senha.');
      return run(() => api.login(nickname.trim(), password));
    }
    run(() => api.start(nickname.trim(), avatar), setCreated);
  }

  function switchMode() {
    setMode(isLogin ? 'register' : 'login');
    setError('');
    setPassword('');
  }

  async function copyPassword() {
    try { await navigator.clipboard.writeText(created.password); setCopied(true); } catch { /* sem permissão */ }
  }

  return (
    <div className="flex min-h-screen flex-col bg-canvas px-6 py-8 sm:px-12">
      <header className="mx-auto flex w-full max-w-[920px] items-center justify-between">
        <Logo big href="#" />
        <a href="#" className="flex items-center gap-2 text-xs font-semibold text-brand-600">
          <CircleHelp size={15} /> Precisa de ajuda?
        </a>
      </header>

      <main className="mx-auto mt-10 w-full max-w-[920px] flex-1">
        <div className="grid overflow-hidden border border-slate-200 bg-white shadow-xl shadow-slate-200/60 md:grid-cols-2">
          {/* Painel esquerdo */}
          <section className="hidden flex-col bg-brand-50 p-9 md:flex">
            <span className="w-fit rounded-full bg-white px-3 py-1.5 text-[9px] font-bold uppercase text-brand-600">
              Seu parceiro de descobertas
            </span>
            <h2 className="mt-9 text-[32px] font-extrabold leading-[1.15] text-[#2D1F5E]">Oi, eu sou o Codiguin!</h2>
            <p className="mt-3 text-[13px] leading-snug text-[#5E5380]">
              Vou te acompanhar em cada descoberta. Vamos aprender coisas incríveis juntos?
            </p>
            <RobotHero className="mx-auto mt-6 h-[250px]" />
            <p className="mx-auto -mt-1 flex w-fit items-center gap-2 rounded-full bg-white px-4 py-2 text-[11px] text-[#5E5380] shadow-sm">
              <Star size={14} className="text-orange-500" /> Grandes ideias começam com curiosidade.
            </p>
            <div className="mt-5 flex justify-center gap-1.5" aria-hidden="true">
              <span className="h-1.5 w-6 rounded-full bg-brand-500" />
              <span className="h-1.5 w-1.5 rounded-full bg-brand-200" />
              <span className="h-1.5 w-1.5 rounded-full bg-brand-200" />
            </div>
          </section>

          {/* Lado direito */}
          <section className="px-8 py-10 sm:px-12">
            {created ? (
              <div className="flex h-full flex-col justify-center">
                <p className="text-[9px] font-bold uppercase tracking-wide text-brand-600">Cadastro feito</p>
                <h1 className="mt-3 text-[28px] font-extrabold leading-tight">Tudo pronto, {created.user.name}!</h1>
                <p className="mt-2 text-xs text-ink-soft">Esta é a sua senha secreta. Você vai usá-la para voltar depois.</p>

                <div className="mt-8 flex items-center justify-between rounded-2xl border-2 border-dashed border-brand-200 bg-brand-50 px-5 py-4">
                  <span className="select-all font-mono text-3xl font-extrabold tracking-wide text-brand-700">{created.password}</span>
                  <button onClick={copyPassword} className="flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-[11px] font-semibold text-brand-600">
                    {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? 'Copiada' : 'Copiar'}
                  </button>
                </div>
                <p className="mt-3 text-[11px] text-ink-soft">Anote em um lugar seguro. Ela aparece só desta vez.</p>

                <button onClick={() => onEnter(created.token)}
                        className="mt-8 flex w-full items-center justify-between rounded-xl bg-brand-500 px-6 py-4 text-sm font-bold text-white hover:bg-brand-600">
                  <span className="flex-1 text-center">Anotei! Começar a aventura</span> <ArrowRight size={18} />
                </button>
              </div>
            ) : (
              <>
                <p className="text-[9px] font-bold uppercase tracking-wide text-brand-600">Um novo jeito de aprender</p>
                <h1 className="mt-3 text-[28px] font-extrabold leading-tight">
                  {isLogin ? 'Que bom te ver de novo!' : 'Sua aventura começa aqui.'}
                </h1>

                <form onSubmit={handleSubmit} className="mt-9">
                  <label htmlFor="nickname" className="text-[13px] font-bold">Seu apelido</label>
                  <div className="relative mt-3">
                    <input id="nickname" value={nickname} maxLength={MAX} autoComplete="nickname"
                           onChange={(e) => { setNickname(e.target.value); setError(''); }}
                           placeholder="Digite seu apelido" className={`${field} pr-14`} />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[11px] text-ink-soft">{nickname.length}/{MAX}</span>
                  </div>
                  <p className={`mt-2 text-[11px] ${error ? 'text-red-600' : 'text-ink-soft'}`} role={error ? 'alert' : undefined}>
                    {error || (isLogin ? ' ' : 'Pode inventar! Não precisa usar seu nome de verdade.')}
                  </p>

                  {isLogin ? (
                    <div className="mt-4">
                      <label htmlFor="password" className="text-[13px] font-bold">Sua senha secreta</label>
                      <input id="password" value={password} autoComplete="current-password"
                             onChange={(e) => { setPassword(e.target.value); setError(''); }}
                             placeholder="A senha que você anotou" className={`${field} mt-3`} />
                    </div>
                  ) : (
                    <>
                      <div className="mt-6 flex items-baseline justify-between">
                        <span className="text-[13px] font-bold" id="avatar-label">Escolha seu avatar</span>
                      </div>
                      <div role="radiogroup" aria-labelledby="avatar-label" className="mt-3 grid grid-cols-4 gap-2">
                        {AVATAR_OPTIONS.map((a) => {
                          const selected = avatar === a.id;
                          return (
                            <button key={a.id} type="button" role="radio" aria-checked={selected} onClick={() => setAvatar(a.id)}
                                    className="flex flex-col items-center gap-2">
                              <span className={`relative grid h-[62px] w-full place-items-center rounded-lg border-2 ${
                                selected ? 'border-brand-500 bg-brand-50' : 'border-slate-200 bg-slate-50'}`}>
                                <Avatar id={a.id} className="h-11 w-11" />
                                {selected && (
                                  <span className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-brand-500 text-white">
                                    <Check size={12} strokeWidth={3} />
                                  </span>
                                )}
                              </span>
                              <span className={`text-[10px] font-semibold ${selected ? 'text-brand-600' : 'text-ink-soft'}`}>{a.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </>
                  )}

                  <button type="submit" disabled={busy}
                          className="mt-6 flex w-full items-center justify-between rounded-xl bg-brand-500 px-6 py-4 text-sm font-bold text-white hover:bg-brand-600 disabled:opacity-60">
                    <span className="flex-1 text-center">{isLogin ? 'Entrar' : 'Entrar na Aventura'}</span> <ArrowRight size={18} />
                  </button>

                  <div className="my-3 flex items-center gap-3 text-[10px] text-ink-soft">
                    <span className="h-px flex-1 bg-slate-200" /> ou <span className="h-px flex-1 bg-slate-200" />
                  </div>

                  <button type="button" disabled={busy} onClick={() => run(api.guest)}
                          className="w-full rounded-xl border border-slate-300 py-3.5 text-xs font-bold text-brand-600 hover:bg-slate-50 disabled:opacity-60">
                    Explorar como visitante
                  </button>
                  <p className="mt-3 text-[11px] text-ink-soft">Você pode experimentar. Seu progresso não será salvo.</p>

                  <button type="button" onClick={switchMode}
                          className="mt-5 w-full rounded-xl border-2 border-brand-500 bg-brand-50 py-3.5 text-sm font-bold text-brand-600 hover:bg-brand-100">
                    {isLogin ? 'Ainda não tenho cadastro' : 'Já tenho uma conta'}
                  </button>
                </form>
              </>
            )}
          </section>
        </div>
      </main>

      <footer className="mt-10 flex flex-col items-center gap-2 text-[11px] text-ink-soft">
        <p className="flex items-center gap-2"><ShieldCheck size={14} /> Só um apelido. Nenhum dado pessoal para começar.</p>
        <a href="#" className="font-medium text-brand-600">Para famílias e educadores</a>
      </footer>
    </div>
  );
}
