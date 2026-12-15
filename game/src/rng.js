// Deterministic seeded randomness: both panels of a scene are painted from
// the same seed, so they are identical except for the planted differences.

export function makeRng(seed) {
  let state = (seed >>> 0) || 1;
  return function nextRandom() {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 4294967296;
  };
}

export function rngRange(rng, low, high) {
  return low + rng() * (high - low);
}

export function rngInt(rng, low, high) {
  return Math.floor(rngRange(rng, low, high + 1));
}

export function rngPick(rng, list) {
  return list[Math.floor(rng() * list.length) % list.length];
}

export function rngShuffle(rng, list) {
  const copy = list.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const held = copy[i];
    copy[i] = copy[j];
    copy[j] = held;
  }
  return copy;
}

export function hashString(text) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}
