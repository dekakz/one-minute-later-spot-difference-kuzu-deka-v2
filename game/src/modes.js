// Play modes: the same hunt under four kinds of pressure.
export const MODES = [
  {
    id: 'campaign', name: 'CAMPAIGN', hearts: 3, hints: 3, secondsPerScene: 240,
    blurb: '24 scenes · 3 hearts · 3 hints',
  },
  {
    id: 'blitz', name: 'BLITZ', hearts: 3, hints: 1, secondsPerScene: 90,
    blurb: '90s a scene · combo pays double',
  },
  {
    id: 'zen', name: 'ZEN', hearts: 99, hints: 99, secondsPerScene: 0,
    blurb: 'no timer · no hearts · just looking',
  },
  {
    id: 'hardcore', name: 'HARDCORE', hearts: 1, hints: 0, secondsPerScene: 150,
    blurb: '1 heart · no hints · no mercy',
  },
];

export function modeById(id) {
  return MODES.find((mode) => mode.id === id) || MODES[0];
}

export function modeScoreMultiplier(mode) {
  if (mode.id === 'blitz') return 2;
  if (mode.id === 'hardcore') return 3;
  if (mode.id === 'zen') return 0.5;
  return 1;
}

export function timerPressure(secondsLeft, secondsTotal) {
  if (!secondsTotal) return 'calm';
  const fraction = secondsLeft / secondsTotal;
  if (fraction < 0.18) return 'critical';
  if (fraction < 0.4) return 'urgent';
  return 'calm';
}
