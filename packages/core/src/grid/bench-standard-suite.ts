export type WarGridBenchOperation =
  'render' | 'sort' | 'filter' | 'group' | 'edit';

/** Deterministic PRNG (mulberry32). */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Standard dataset: same seed gives identical rows. */
export function generateStandardDataset(
  seed: number,
  rows = 10_000,
  cols = 20,
): Record<string, string | number>[] {
  const rnd = seededRandom(seed);
  return Array.from({ length: rows }, (_, r) => {
    const row: Record<string, string | number> = {
      id: r,
      group: `g${Math.floor(rnd() * 50)}`,
      text: rnd() < 0.1 ? 'match' : 'other',
    };
    for (let c = 3; c < cols; c++) row[`n${c}`] = Math.round(rnd() * 1e6);
    return row;
  });
}

/** Operation timing markers documented for the suite. */
export const standardOperationMarkers: Record<
  WarGridBenchOperation,
  { start: string; end: string }
> = {
  render: { start: 'mount called', end: 'first paint of body rows' },
  sort: { start: 'column header click', end: 'sorted rows painted' },
  filter: { start: 'filter value committed', end: 'filtered rows painted' },
  group: { start: 'group by applied', end: 'group rows painted' },
  edit: { start: 'edit committed', end: 'cell repainted' },
};
