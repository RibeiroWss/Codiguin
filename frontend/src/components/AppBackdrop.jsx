// Fundo decorativo das telas internas (Painel, Cursos, Loja, Lição...).
// É a versão minimalista dos desenhos da tela de login: poucos traços, bem claros,
// presos na janela (fixed), atrás de tudo, sem receber cliques e escondidos de leitores de tela.

function Sparkle({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M12 0c.6 6.4 5.6 11.4 12 12-6.4.6-11.4 5.6-12 12-.6-6.4-5.6-11.4-12-12C6.4 11.4 11.4 6.4 12 0z" />
    </svg>
  );
}

function Star({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
      <path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7.1L12 17.3 5.8 21l1.6-7.1L2 9.2l7.1-.6z" />
    </svg>
  );
}

// Foguete só no contorno, sem cores, para não chamar atenção
function RocketLine({ className = '' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round">
      <path d="M32 4c10 8 14 20 12 34H20C18 24 22 12 32 4z" />
      <circle cx="32" cy="22" r="6" />
      <path d="M20 30l-9 10 9 2M44 30l9 10-9 2" />
      <path d="M26 46c1 5 6 10 6 10s5-5 6-10" />
    </svg>
  );
}

function Code({ children, className = '' }) {
  return <span className={`font-mono font-extrabold leading-none ${className}`}>{children}</span>;
}

// [classe de posição, atraso, duração, conteúdo]
// No computador os desenhos ficam nas bordas (à direita do conteúdo e embaixo);
// no celular sobram só dois, pequenos, nos cantos de baixo.
const ITEMS = [
  ['right-[2.5%] top-[18%] hidden lg:block', 0, 16, <Code className="text-3xl text-brand-500/[.14] rotate-[-8deg] inline-block">{'</>'}</Code>],
  ['right-[4%] top-[58%] hidden xl:block', 3, 19, <RocketLine className="h-14 w-14 rotate-[18deg] text-brand-500/[.13]" />],
  ['right-[18%] bottom-[16%] hidden lg:block', 6, 17, <Code className="text-2xl text-orange-500/[.16] rotate-[8deg] inline-block">{'{ }'}</Code>],
  ['left-[230px] bottom-[7%] hidden lg:block', 1.5, 18, <Sparkle className="h-5 w-5 text-brand-500/[.16]" />],
  ['right-[22%] top-[11%] hidden xl:block', 4.5, 15, <Star className="h-5 w-5 text-orange-400/[.22]" />],
  // Celular/tablet
  ['right-[5%] bottom-[96px] lg:hidden', 0, 16, <Code className="text-xl text-brand-500/[.12] rotate-[-8deg] inline-block">{'</>'}</Code>],
  ['left-[6%] bottom-[150px] lg:hidden', 2, 18, <Sparkle className="h-4 w-4 text-orange-400/[.2]" />],
];

export default function AppBackdrop() {
  return (
    <div className="cg-app-bg pointer-events-none fixed inset-0 -z-[1] overflow-hidden" aria-hidden="true">
      <span className="cg-blob right-[-160px] top-[-140px] h-[380px] w-[380px] bg-brand-200" />
      <span className="cg-blob bottom-[-180px] left-[-120px] h-[360px] w-[360px] bg-[#C7E9FB]" />
      <div className="cg-dots absolute inset-0" />
      {ITEMS.map(([pos, delay, dur, node], i) => (
        <span key={i} className={`cg-drift absolute ${pos}`}
              style={{ animationDelay: `${-delay}s`, animationDuration: `${dur}s` }}>
          {node}
        </span>
      ))}
    </div>
  );
}
