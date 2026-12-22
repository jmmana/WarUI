/** Seeded random numbers, apart from the reliability kit so a component can use them without loading it. */

/** Seeded random numbers (mulberry32): one seed gives one sequence. `nonZero` maps seed 0 to 1. */
export function getSeededRandom(seed: number, nonZero = false): () => number {
  let a = nonZero ? seed >>> 0 || 1 : seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
