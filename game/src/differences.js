// Difference engine: where changes hide, what kind they are, and what they
// are called when found. Changes are fair but not obvious — a lantern turns
// teal, a crate stack grows by one, a sign digit flips, birds leave a wire.
// Each kind belongs to a row of the picture so fixtures sit naturally:
// hanging things up high, windows and signs in the middle, props down low.
import { makeRng, rngShuffle } from './rng.js';

// Anchor slots as fractions of the panel (x, y, row: 0 top, 1 mid, 2 low).
export const ANCHOR_SLOTS = [
  [0.11, 0.15, 0], [0.32, 0.11, 0], [0.53, 0.16, 0], [0.74, 0.11, 0], [0.91, 0.18, 0],
  [0.09, 0.38, 1], [0.29, 0.34, 1], [0.50, 0.40, 1], [0.71, 0.35, 1], [0.90, 0.42, 1],
  [0.13, 0.62, 2], [0.35, 0.58, 2], [0.57, 0.64, 2], [0.79, 0.60, 2], [0.92, 0.68, 2],
  [0.24, 0.85, 2], [0.50, 0.87, 2], [0.76, 0.85, 2],
];

// before/after are the two states the anchor painter draws.
export const DIFFERENCE_KINDS = [
  { kind: 'lanternColour', row: 0, label: 'the hanging lantern changed colour', before: '#ff5964', after: '#2ec4b6' },
  { kind: 'flagPattern', row: 0, label: 'the flag swapped its stripes', before: 'stripes', after: 'spots' },
  { kind: 'birdsOnWire', row: 0, label: 'two birds left the wire', before: 5, after: 3 },
  { kind: 'kiteTail', row: 0, label: 'the kite grew a longer tail', before: 3, after: 6 },
  { kind: 'clockHands', row: 0, label: 'the little clock jumped an hour', before: 4, after: 5 },
  { kind: 'buntingOrder', row: 0, label: 'the bunting colours reversed', before: 'warm', after: 'cool' },
  { kind: 'windowLight', row: 1, label: 'a window went dark', before: 'lit', after: 'dark' },
  { kind: 'signDigit', row: 1, label: 'the price sign digit flipped', before: '3', after: '8' },
  { kind: 'awningStripe', row: 1, label: 'the awning stripes turned sideways', before: 'vertical', after: 'horizontal' },
  { kind: 'doorColour', row: 1, label: 'the side door was repainted', before: '#2a9d8f', after: '#e76f51' },
  { kind: 'balloonBunch', row: 1, label: 'a balloon joined the bunch', before: 4, after: 5 },
  { kind: 'posterShape', row: 1, label: 'the poster star became a moon', before: 'star', after: 'moon' },
  { kind: 'crateCount', row: 2, label: 'the crate stack grew by one', before: 2, after: 3 },
  { kind: 'flowerColour', row: 2, label: 'the pot flowers turned violet', before: '#ef476f', after: '#7b2cbf' },
  { kind: 'hatColour', row: 2, label: 'the traveller swapped hats', before: '#ffb703', after: '#118ab2' },
  { kind: 'bottleRow', row: 2, label: 'a bottle vanished from the row', before: 6, after: 5 },
  { kind: 'umbrellaState', row: 2, label: 'the parasol folded shut', before: 'open', after: 'shut' },
  { kind: 'bucketColour', row: 2, label: 'the bucket turned green', before: '#e63946', after: '#2a9d4a' },
  { kind: 'scarfColour', row: 2, label: 'the singer changed scarves', before: '#ff8fa3', after: '#ffd166' },
  { kind: 'catTail', row: 2, label: 'the cat curled its tail the other way', before: 'left', after: 'right' },
];

export function kindsForRow(row) {
  return DIFFERENCE_KINDS.filter((entry) => entry.row === row);
}

// Build the planted differences for one scene: slots shuffled by the scene
// seed, kinds rotated by scene index so neighbouring scenes hide different
// things in similar places.
export function generateDifferences(scene, sceneIndex) {
  const rng = makeRng(scene.seed * 7919 + sceneIndex * 104729);
  const slots = rngShuffle(rng, ANCHOR_SLOTS).slice(0, scene.differences);
  const usedByRow = { 0: 0, 1: 0, 2: 0 };
  const usedKinds = new Set();
  return slots.map((slot, i) => {
    const pool = kindsForRow(slot[2]);
    let pick = pool[(sceneIndex + usedByRow[slot[2]] * 2 + i) % pool.length];
    // never hide the same kind twice in one scene while the pool has more
    for (let step = 0; step < pool.length && usedKinds.has(pick.kind); step++) {
      pick = pool[(pool.indexOf(pick) + 1) % pool.length];
    }
    usedKinds.add(pick.kind);
    usedByRow[slot[2]] += 1;
    return {
      id: i,
      x: slot[0],
      y: slot[1],
      row: slot[2],
      radius: 0.062,
      kind: pick.kind,
      label: pick.label,
      before: pick.before,
      after: pick.after,
      found: false,
    };
  });
}

export function remainingCount(differences) {
  return differences.filter((d) => !d.found).length;
}

export function foundCount(differences) {
  return differences.filter((d) => d.found).length;
}

// Hit test in panel fractions; either panel can be clicked.
export function differenceAt(differences, fx, fy) {
  let best = null;
  let bestDistance = Infinity;
  for (const d of differences) {
    if (d.found) continue;
    const dx = (fx - d.x) * 1.07;
    const dy = fy - d.y;
    const distance = Math.hypot(dx, dy);
    if (distance < d.radius && distance < bestDistance) {
      best = d;
      bestDistance = distance;
    }
  }
  return best;
}
