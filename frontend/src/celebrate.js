import confetti from 'canvas-confetti';

// Confete de recompensa. Quem pediu "menos movimento" no aparelho não vê nada.
const COLORS = ['#7C3AED', '#A78BFA', '#F59E0B', '#059669', '#EF4444', '#3B82F6'];
const base = { colors: COLORS, disableForReducedMotion: true, zIndex: 60 };
const small = () => window.innerWidth < 640;

export function celebrate(kind = 'small') {
  if (kind === 'small') {
    // acerto: um estouro no meio da tela
    confetti({ ...base, particleCount: small() ? 50 : 80, spread: 70, startVelocity: 35, origin: { y: 0.65 } });
  } else if (kind === 'shop') {
    // compra na loja: estrelinhas douradas
    confetti({ ...base, particleCount: 40, spread: 90, shapes: ['star'], colors: ['#FBBF24', '#F59E0B', '#FDE68A'], scalar: 1.2, origin: { y: 0.6 } });
  } else {
    // conquista grande (nível, curso, troféu): dois canhões, um de cada lado
    const n = small() ? 45 : 70;
    confetti({ ...base, particleCount: n, angle: 60, spread: 60, origin: { x: 0, y: 0.75 } });
    confetti({ ...base, particleCount: n, angle: 120, spread: 60, origin: { x: 1, y: 0.75 } });
    setTimeout(() => confetti({ ...base, particleCount: n, spread: 100, startVelocity: 30, origin: { y: 0.5 } }), 350);
  }
}
