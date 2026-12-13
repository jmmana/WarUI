/** Deterministic pseudo-random generator (mulberry32). */
export function createGridSeededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Creates reproducible fixture rows from a schema of column generators. */
export function createGridFixture<K extends string>(
  seed: number,
  count: number,
  schema: Record<K, (rand: () => number, index: number) => unknown>,
): Record<K | 'id', unknown>[] {
  const rand = createGridSeededRandom(seed);
  return Array.from({ length: count }, (_, i) => {
    const row: Record<string, unknown> = { id: `row-${i + 1}` };
    for (const k of Object.keys(schema) as K[]) row[k] = schema[k](rand, i);
    return row;
  });
}
