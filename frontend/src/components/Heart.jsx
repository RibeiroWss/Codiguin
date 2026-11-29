import { useId } from 'react';

const PATH = 'M12 21s-8-5.5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 10c0 5.5-8 11-8 11z';

// v = 1 (cheio), 0.5 (metade) ou 0 (vazio)
export default function Heart({ v = 1, size = 24 }) {
  const id = useId();
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" style={{ width: size, height: size }}>
      <path d={PATH} fill={v >= 1 ? '#EF4444' : '#CBD2E6'} />
      {v > 0 && v < 1 && (
        <>
          <clipPath id={id}><rect x="0" y="0" width="12" height="24" /></clipPath>
          <path d={PATH} fill="#EF4444" clipPath={`url(#${id})`} />
        </>
      )}
    </svg>
  );
}

export const fmtLives = (n) => String(n).replace('.', ',');
