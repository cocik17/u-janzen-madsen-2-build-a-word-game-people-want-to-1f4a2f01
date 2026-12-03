// rng.js — a small seeded random generator (mulberry32) plus helpers, so a
// given seed always deals the same rounds. Shot mode and playtests rely on it.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeRng(seed) {
  const next = mulberry32(seed);
  return {
    next,
    /** Integer in [0, max). */
    int(max) {
      return Math.floor(next() * max);
    },
    /** Pick one element of an array. */
    pick(array) {
      return array[Math.floor(next() * array.length)];
    },
    /** A shuffled copy of an array (Fisher-Yates). */
    shuffle(array) {
      const copy = array.slice();
      for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = Math.floor(next() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    },
  };
}
