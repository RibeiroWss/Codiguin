import { SHOP_ART } from './ShopArt.jsx';

// Avatares em SVG (viewBox 64x64)
const faces = {
  codiguin: (
    <>
      <rect x="10" y="12" width="44" height="40" rx="16" fill="#E9DFFF" stroke="#C9B3FF" strokeWidth="2" />
      <rect x="4" y="26" width="6" height="12" rx="3" fill="#8B5CF6" />
      <rect x="54" y="26" width="6" height="12" rx="3" fill="#8B5CF6" />
      <rect x="16" y="20" width="32" height="24" rx="10" fill="#2A2150" />
      <ellipse cx="25" cy="31" rx="4" ry="5" fill="#5EEAC0" />
      <ellipse cx="39" cy="31" rx="4" ry="5" fill="#5EEAC0" />
      <path d="M28 39q4 3 8 0" stroke="#5EEAC0" strokeWidth="2" fill="none" strokeLinecap="round" />
      <circle cx="32" cy="7" r="3" fill="#FB923C" /><rect x="31" y="8" width="2" height="5" fill="#C9B3FF" />
    </>
  ),
  gatinho: (
    <>
      <path d="M10 28 12 8l14 10zM54 28 52 8 38 18z" fill="#F59E0B" />
      <circle cx="32" cy="35" r="22" fill="#F9A03F" />
      <path d="M32 14v8M24 15l2 7M40 15l-2 7" stroke="#C2410C" strokeWidth="2.5" strokeLinecap="round" />
      <ellipse cx="32" cy="42" rx="10" ry="7" fill="#FFE7C7" />
      <ellipse cx="23" cy="33" rx="3" ry="4" fill="#3B2A1A" /><ellipse cx="41" cy="33" rx="3" ry="4" fill="#3B2A1A" />
      <path d="M29 40h6l-3 3z" fill="#F472B6" />
      <path d="M32 43q-3 4-6 2M32 43q3 4 6 2" stroke="#3B2A1A" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    </>
  ),
  astro: (
    <>
      <path d="M32 8c15 0 24 10 22 22-1 13-10 24-22 24S11 43 10 30C8 18 17 8 32 8z" fill="#7DDDB5" />
      <path d="M17 26c6-3 9 2 8 8-5 1-10-2-8-8zM47 26c-6-3-9 2-8 8 5 1 10-2 8-8z" fill="#1F3A34" />
      <path d="M27 44q5 4 10 0" stroke="#1F3A34" strokeWidth="2" fill="none" strokeLinecap="round" />
    </>
  ),
  panda: (
    <>
      <circle cx="13" cy="15" r="8" fill="#8B7BB8" /><circle cx="51" cy="15" r="8" fill="#8B7BB8" />
      <circle cx="32" cy="34" r="22" fill="#E7DEFA" />
      <ellipse cx="22" cy="32" rx="7" ry="8" fill="#8B7BB8" /><ellipse cx="42" cy="32" rx="7" ry="8" fill="#8B7BB8" />
      <circle cx="22" cy="32" r="2.5" fill="#fff" /><circle cx="42" cy="32" r="2.5" fill="#fff" />
      <ellipse cx="32" cy="41" rx="4" ry="3" fill="#5B4B8A" />
      <path d="M28 46q4 3 8 0" stroke="#5B4B8A" strokeWidth="2" fill="none" strokeLinecap="round" />
    </>
  ),
};

export const AVATAR_OPTIONS = [
  { id: 'codiguin', label: 'Codiguin' },
  { id: 'gatinho', label: 'Gatinho' },
  { id: 'astro', label: 'Astro' },
  { id: 'panda', label: 'Panda' },
];

export function Avatar({ id = 'codiguin', className = 'h-12 w-12' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">{faces[id] ?? SHOP_ART[id]?.node ?? faces.codiguin}</svg>
  );
}

// Robô grande do painel esquerdo do login
export function RobotHero({ className = '' }) {
  return (
    <svg viewBox="0 0 280 300" className={className} role="img" aria-label="Robô Codiguin acenando">
      <ellipse cx="140" cy="285" rx="60" ry="7" fill="#D9CCF7" opacity=".7" />
      <circle cx="140" cy="18" r="7" fill="#FB923C" /><rect x="137" y="22" width="6" height="22" fill="#C9B3FF" />
      <rect x="40" y="62" width="14" height="40" rx="7" fill="#8B5CF6" transform="translate(70 0)" />
      <rect x="208" y="62" width="14" height="40" rx="7" fill="#8B5CF6" transform="translate(-72 0)" />
      <rect x="64" y="40" width="152" height="112" rx="44" fill="#EFE8FF" stroke="#CDBBFF" strokeWidth="4" />
      <rect x="80" y="58" width="120" height="76" rx="32" fill="#2A2150" />
      <ellipse cx="116" cy="92" rx="14" ry="17" fill="#5EEAC0" /><ellipse cx="164" cy="92" rx="14" ry="17" fill="#5EEAC0" />
      <path d="M124 116q16 12 32 0" stroke="#5EEAC0" strokeWidth="5" fill="none" strokeLinecap="round" />
      <rect x="86" y="160" width="108" height="92" rx="34" fill="#EFE8FF" stroke="#CDBBFF" strokeWidth="4" />
      <rect x="118" y="186" width="44" height="44" rx="12" fill="#E3D8FF" />
      <path d="M143 190l-12 22h10l-4 16 14-24h-10z" fill="#22C55E" />
      <rect x="104" y="248" width="26" height="30" rx="10" fill="#EFE8FF" stroke="#CDBBFF" strokeWidth="3" />
      <rect x="150" y="248" width="26" height="30" rx="10" fill="#EFE8FF" stroke="#CDBBFF" strokeWidth="3" />
      <path d="M92 190C70 184 56 160 60 126" stroke="#EFE8FF" strokeWidth="22" strokeLinecap="round" fill="none" />
      <path d="M92 190C70 184 56 160 60 126" stroke="#CDBBFF" strokeWidth="2" strokeLinecap="round" fill="none" />
      <rect x="46" y="86" width="30" height="42" rx="14" fill="#EFE8FF" stroke="#CDBBFF" strokeWidth="3" />
      <path d="M190 196c22 2 34 12 36 26" stroke="#EFE8FF" strokeWidth="22" strokeLinecap="round" fill="none" />
      <circle cx="238" cy="70" r="5" fill="#5EEAC0" /><circle cx="48" cy="210" r="6" fill="#FB923C" />
      <path d="M250 110l4 9 9 4-9 4-4 9-4-9-9-4 9-4z" fill="#5EEAC0" />
    </svg>
  );
}
