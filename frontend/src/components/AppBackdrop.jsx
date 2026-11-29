// Fundo decorativo das telas internas (Painel, Cursos, Loja, Lição...).
// Usa os mesmos desenhos e a mesma intensidade da tela de login: manchas coloridas,
// textura de pontinhos, robô, foguete, estrelas e símbolos de código flutuando.
// Fica preso na janela (fixed), atrás de tudo, sem receber cliques e escondido de leitores de tela.
import { Code, MiniRobot, Rocket, Sparkle, Star } from './LoginBackdrop.jsx';

// No computador, o menu lateral ocupa 200px e o conteúdo fica centralizado (até 1180px).
// Os desenhos ficam centralizados nas faixas livres dos dois lados do conteúdo (--gc, no CSS)
// e crescem conforme sobra espaço (--gs), para aparecerem inteiros, como no login.
// [lado, topo, atraso, duração, conteúdo]
const SIDE = [
  ['L', '13%', 0, 7, <Code className="h-16 w-16 rotate-[-10deg] text-xl text-brand-500">{'</>'}</Code>],
  ['L', '30%', 2.4, 6.5, <Sparkle className="h-8 w-8 text-brand-500/60" />],
  ['L', '47%', 1.2, 9, <MiniRobot className="h-28 w-24 drop-shadow-md" />],
  ['L', '68%', 0.6, 8, <Code className="h-14 w-14 rotate-[8deg] text-lg text-orange-500">{'{ }'}</Code>],
  ['L', '86%', 2, 6, <Star className="h-9 w-9 text-orange-400" />],
  ['R', '12%', 0.8, 8.5, <Rocket className="h-24 w-24 rotate-[18deg] drop-shadow-md" />],
  ['R', '33%', 2.8, 6, <Star className="h-8 w-8 text-brand-500/50" />],
  ['R', '49%', 1.6, 7.5, <Code className="h-14 w-14 rotate-[10deg] text-lg text-sky-500">( )</Code>],
  ['R', '69%', 0.3, 9.5, <Code className="h-16 w-16 rotate-[-6deg] text-2xl text-brand-600">;</Code>],
  ['R', '88%', 1.4, 7, <Sparkle className="h-10 w-10 text-orange-400/80" />],
];

// Celular/tablet: o conteúdo ocupa a largura toda, então os desenhos são menores e
// ficam nas margens e nos espaços entre os blocos, com as mesmas cores do login.
const MOBILE = [
  ['left-[-6px] top-[88px]', 0, 7, <Code className="h-9 w-9 rotate-[-10deg] text-xs text-brand-500">{'</>'}</Code>],
  ['right-[2px] top-[26%]', 2.8, 6, <Star className="h-4 w-4 text-orange-400" />],
  ['left-[1px] top-[40%]', 2.4, 6.5, <Sparkle className="h-4 w-4 text-brand-500/70" />],
  ['right-[-8px] top-[52%]', 0.8, 8.5, <Rocket className="h-10 w-10 rotate-[18deg] drop-shadow-md" />],
  ['left-[-4px] top-[66%]', 0.6, 8, <Code className="h-9 w-9 rotate-[8deg] text-xs text-orange-500">{'{ }'}</Code>],
  ['right-[2px] top-[80%]', 1.4, 7, <Sparkle className="h-4 w-4 text-orange-400/90" />],
  ['left-[2px] bottom-[60px]', 2, 6, <Star className="h-4 w-4 text-brand-500/60" />],
];

// focus: tela de lição (sem menu lateral)
export default function AppBackdrop({ focus = false }) {
  return (
    <div className={`cg-login-bg cg-app-bg ${focus ? 'fo' : ''} pointer-events-none fixed inset-0 -z-[1] overflow-hidden`} aria-hidden="true">
      <span className="cg-blob left-[80px] top-[-80px] h-[360px] w-[360px] bg-brand-200" />
      <span className="cg-blob bottom-[-140px] right-[-100px] h-[420px] w-[420px] bg-[#C7E9FB]" />
      <span className="cg-blob left-[40%] top-[45%] h-[260px] w-[260px] bg-[#FFE3CC]" />
      <span className="cg-blob right-[-60px] top-[-60px] hidden h-[280px] w-[280px] bg-[#FFE3CC] lg:block" />
      <div className="cg-dots absolute inset-0" />
      {SIDE.map(([side, top, delay, dur, node], i) => (
        <span key={`s${i}`} className={`cg-gi ${side === 'L' ? 'l' : 'r'} absolute hidden lg:block`} style={{ top }}>
          <span className="cg-float block" style={{ animationDelay: `${-delay}s`, animationDuration: `${dur}s` }}>{node}</span>
        </span>
      ))}
      {MOBILE.map(([pos, delay, dur, node], i) => (
        <span key={`m${i}`} className={`cg-float absolute lg:hidden ${pos}`}
              style={{ animationDelay: `${-delay}s`, animationDuration: `${dur}s` }}>
          {node}
        </span>
      ))}
    </div>
  );
}
