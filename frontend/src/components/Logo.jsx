// Cabeça de robô num quadradinho roxo + nome em Fredoka com degradê
export function RobotMark({ size = 26 }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true">
      <circle cx="16" cy="4.2" r="2.4" fill="#FB923C" /><rect x="15.2" y="5.5" width="1.6" height="4" rx=".8" fill="#fff" />
      <rect x="6" y="9" width="20" height="16" rx="6.5" fill="#fff" />
      <rect x="3" y="14" width="3" height="6" rx="1.5" fill="#E9DFFF" /><rect x="26" y="14" width="3" height="6" rx="1.5" fill="#E9DFFF" />
      <rect x="9" y="12.5" width="14" height="9" rx="4" fill="#2A2150" />
      <ellipse cx="13.2" cy="16.8" rx="1.7" ry="2.2" fill="#5EEAC0" /><ellipse cx="18.8" cy="16.8" rx="1.7" ry="2.2" fill="#5EEAC0" />
    </svg>
  );
}

export default function Logo({ big = false, href = '#/' }) {
  return (
    <a href={href} className={`cg-logo ${big ? 'big' : ''}`} aria-label="Codiguin">
      <span className="lg"><RobotMark size={big ? 40 : 26} /></span>
      <span className="nm">codiguin</span>
    </a>
  );
}
