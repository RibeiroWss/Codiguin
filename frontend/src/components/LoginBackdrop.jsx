// Desenhos decorativos do fundo da tela de login/cadastro.
// Ficam atrás do cartão (z-0), não recebem cliques e são ignorados por leitores de tela.

export function Star({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7.1L12 17.3 5.8 21l1.6-7.1L2 9.2l7.1-.6z" />
    </svg>
  );
}

export function Sparkle({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M12 0c.6 6.4 5.6 11.4 12 12-6.4.6-11.4 5.6-12 12-.6-6.4-5.6-11.4-12-12C6.4 11.4 11.4 6.4 12 0z" />
    </svg>
  );
}

export function MiniRobot({ className = '' }) {
  return (
    <svg viewBox="0 0 80 90" className={className}>
      <line x1="40" y1="6" x2="40" y2="18" stroke="#7C3AED" strokeWidth="3" strokeLinecap="round" />
      <circle cx="40" cy="6" r="5" fill="#F97316" />
      <rect x="12" y="18" width="56" height="42" rx="14" fill="#fff" stroke="#7C3AED" strokeWidth="3" />
      <rect x="20" y="27" width="40" height="22" rx="9" fill="#2D1F5E" />
      <circle cx="31" cy="38" r="4" fill="#7DD3FC" />
      <circle cx="49" cy="38" r="4" fill="#7DD3FC" />
      <rect x="4" y="32" width="8" height="14" rx="4" fill="#DCCBFF" />
      <rect x="68" y="32" width="8" height="14" rx="4" fill="#DCCBFF" />
      <rect x="24" y="64" width="32" height="20" rx="8" fill="#DCCBFF" stroke="#7C3AED" strokeWidth="3" />
      <circle cx="40" cy="74" r="3.5" fill="#F97316" />
    </svg>
  );
}

export function Rocket({ className = '' }) {
  return (
    <svg viewBox="0 0 64 64" className={className}>
      <path d="M32 4c10 8 14 20 12 34H20C18 24 22 12 32 4z" fill="#fff" stroke="#7C3AED" strokeWidth="3" strokeLinejoin="round" />
      <circle cx="32" cy="22" r="6" fill="#7DD3FC" stroke="#7C3AED" strokeWidth="3" />
      <path d="M20 30l-9 10 9 2zM44 30l9 10-9 2z" fill="#DCCBFF" stroke="#7C3AED" strokeWidth="3" strokeLinejoin="round" />
      <path d="M26 42c0 8 6 14 6 14s6-6 6-14z" fill="#F97316" />
    </svg>
  );
}

export function Code({ children, className = '' }) {
  return (
    <span className={`grid place-items-center rounded-2xl bg-white/70 font-mono font-extrabold shadow-sm ${className}`}>
      {children}
    </span>
  );
}

// [classe de posição, atraso, duração, conteúdo]
const ITEMS = [
  // Lado esquerdo
  ['left-[4%] top-[14%] hidden lg:block', 0, 7, <Code className="h-16 w-16 rotate-[-10deg] text-xl text-brand-500">{'</>'}</Code>],
  ['left-[9%] top-[42%] hidden lg:block', 1.2, 9, <MiniRobot className="h-28 w-24 drop-shadow-md" />],
  ['left-[3%] top-[72%] hidden lg:block', 0.6, 8, <Code className="h-14 w-14 rotate-[8deg] text-lg text-orange-500">{'{ }'}</Code>],
  ['left-[14%] top-[86%] hidden xl:block', 2, 6, <Star className="h-7 w-7 text-orange-400" />],
  ['left-[15%] top-[24%] hidden xl:block', 2.4, 6.5, <Sparkle className="h-6 w-6 text-brand-500/60" />],
  // Lado direito
  ['right-[5%] top-[12%] hidden lg:block', 0.8, 8.5, <Rocket className="h-24 w-24 rotate-[18deg] drop-shadow-md" />],
  ['right-[3%] top-[45%] hidden lg:block', 1.6, 7.5, <Code className="h-14 w-14 rotate-[10deg] text-lg text-sky-500">( )</Code>],
  ['right-[10%] top-[70%] hidden lg:block', 0.3, 9.5, <Code className="h-16 w-16 rotate-[-6deg] text-2xl text-brand-600">;</Code>],
  ['right-[14%] top-[33%] hidden xl:block', 2.8, 6, <Star className="h-6 w-6 text-brand-500/50" />],
  ['right-[4%] top-[88%] hidden xl:block', 1.4, 7, <Sparkle className="h-8 w-8 text-orange-400/80" />],
  // Celular/tablet: poucos e pequenos, nos cantos de cima
  ['left-[4%] top-[10px] lg:hidden', 0, 7, <Sparkle className="h-5 w-5 text-brand-500/50" />],
  ['right-[30%] top-[18px] sm:right-[40%] lg:hidden', 1, 8, <Star className="h-4 w-4 text-orange-400/70" />],
  ['left-[3%] bottom-[16px] hidden sm:block lg:hidden', 1.8, 8, <Code className="h-10 w-10 rotate-[-8deg] text-sm text-brand-500/80">{'</>'}</Code>],
  ['right-[4%] bottom-[24px] hidden sm:block lg:hidden', 0.6, 7, <Code className="h-9 w-9 rotate-[8deg] text-sm text-orange-500/80">{'{ }'}</Code>],
];

export default function LoginBackdrop() {
  return (
    <div className="cg-login-bg pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
      <span className="cg-blob left-[-120px] top-[-80px] h-[360px] w-[360px] bg-brand-200" />
      <span className="cg-blob bottom-[-140px] right-[-100px] h-[420px] w-[420px] bg-[#C7E9FB]" />
      <span className="cg-blob left-[40%] top-[55%] hidden h-[260px] w-[260px] bg-[#FFE3CC] lg:block" />
      <div className="cg-dots absolute inset-0" />
      {ITEMS.map(([pos, delay, dur, node], i) => (
        <span key={i} className={`cg-float absolute ${pos}`}
              style={{ animationDelay: `${-delay}s`, animationDuration: `${dur}s` }}>
          {node}
        </span>
      ))}
    </div>
  );
}
