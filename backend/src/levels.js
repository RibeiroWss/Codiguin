// Cada nível pede 150 XP. Nível 1 = 0 XP, nível 3 = 300 XP, nível 10 = 1.350 XP.
export const LEVEL_XP = 150;
export const levelOf = (xp) => 1 + Math.floor(xp / LEVEL_XP);

// Título divertido de cada faixa de nível
export function titleOf(level) {
  if (level <= 2) return 'Curioso(a) do código';
  if (level <= 4) return 'Aprendiz de loops';
  if (level <= 6) return 'Domador(a) de loops';
  if (level <= 8) return 'Caçador(a) de bugs';
  if (level <= 9) return 'Mestre(a) das funções';
  return 'Lenda do Codiguin';
}
