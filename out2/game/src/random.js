// Star Atlas — deterministic randomness.
// The game never calls the built-in random function or the wall clock in
// its logic. Every random draw comes from a mulberry32 generator seeded
// same seed always builds the same star system and the same screenshots.
export function mulberry32(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function range(rng, low, high) {
  return low + rng() * (high - low);
}

export function pick(rng, items) {
  return items[Math.floor(rng() * items.length)];
}

export function angle(rng) {
  return rng() * Math.PI * 2;
}
