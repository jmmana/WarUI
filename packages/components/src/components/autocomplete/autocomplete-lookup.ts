/** Pure lookup helpers for grid cells: key/label resolution, cascades, shared cache. */

export interface AutoCompleteLookupItem<K = unknown> {
  key: K;
  label: string;
}

/** Resolves display labels for stored keys, in batches, with memo; never shows raw ids when known. */
export class AutoCompleteLabelResolver<K = unknown> {
  private readonly labels = new Map<K, string>();
  private readonly inFlight = new Map<K, Promise<void>>();
  requests = 0;

  constructor(
    private readonly fetchBatch: (
      keys: readonly K[],
    ) => Promise<readonly AutoCompleteLookupItem<K>[]>,
    private readonly batchSize = 50,
  ) {}

  /** Labels already known (from loaded lists or earlier lookups). */
  seed(items: readonly AutoCompleteLookupItem<K>[]): void {
    for (const i of items) this.labels.set(i.key, i.label);
  }

  labelOf(key: K): string | undefined {
    return this.labels.get(key);
  }

  /** Fetches the labels of the keys not known yet; identical keys share one request. */
  async resolve(keys: readonly K[]): Promise<Map<K, string>> {
    const missing = [...new Set(keys)].filter(
      (k) => !this.labels.has(k) && !this.inFlight.has(k),
    );
    const jobs: Promise<void>[] = [];
    for (let i = 0; i < missing.length; i += this.batchSize) {
      const batch = missing.slice(i, i + this.batchSize);
      this.requests++;
      const job = this.fetchBatch(batch).then((items) => {
        for (const it of items) this.labels.set(it.key, it.label);
        for (const k of batch) this.inFlight.delete(k);
      });
      for (const k of batch) this.inFlight.set(k, job);
      jobs.push(job);
    }
    await Promise.all([
      ...jobs,
      ...keys
        .map((k) => this.inFlight.get(k))
        .filter((p): p is Promise<void> => p !== undefined),
    ]);
    const out = new Map<K, string>();
    for (const k of keys) {
      const l = this.labels.get(k);
      if (l !== undefined) out.set(k, l);
    }
    return out;
  }
}

/** Label-to-key resolution for paste and fill-down; unmatched entries are reported. */
export function autoCompleteResolveLabels<K>(
  texts: readonly string[],
  items: readonly AutoCompleteLookupItem<K>[],
): { matched: { text: string; key: K }[]; unmatched: string[] } {
  const matched: { text: string; key: K }[] = [];
  const unmatched: string[] = [];
  for (const raw of texts) {
    const t = raw.trim().toLowerCase();
    const hit = items.find((i) => i.label.toLowerCase() === t);
    if (hit) matched.push({ text: raw, key: hit.key });
    else unmatched.push(raw);
  }
  return { matched, unmatched };
}

export type AutoCompleteResetPolicy = 'clear' | 'keep-if-valid' | 'ask';

/**
 * What to do with a child value after its parent changed: `clear`, `keep` (still valid), or
 * `ask` (the app must confirm).
 */
export function autoCompleteResetChild<K>(
  policy: AutoCompleteResetPolicy,
  child: K | null,
  validChildren: readonly K[],
): 'clear' | 'keep' | 'ask' {
  if (child === null) return 'keep';
  if (policy === 'clear') return 'clear';
  const valid = validChildren.includes(child);
  if (policy === 'keep-if-valid') return valid ? 'keep' : 'clear';
  return valid ? 'keep' : 'ask';
}

/** Applies a parent change down a chain of levels; returns the new row and the cleared levels. */
export function autoCompleteCascade<R extends Record<string, unknown>>(
  row: R,
  changed: string,
  levels: readonly { field: string; valid: (row: R) => readonly unknown[] }[],
  policy: AutoCompleteResetPolicy = 'keep-if-valid',
): { row: R; cleared: string[]; ask: string[] } {
  const next: Record<string, unknown> = { ...row };
  const cleared: string[] = [];
  const ask: string[] = [];
  const start = levels.findIndex((l) => l.field === changed);
  for (const level of levels.slice(start + 1)) {
    const action = autoCompleteResetChild(
      policy,
      (next[level.field] ?? null) as unknown,
      level.valid(next as R),
    );
    if (action === 'clear') {
      next[level.field] = null;
      cleared.push(level.field);
    } else if (action === 'ask') ask.push(level.field);
  }
  return { row: next as R, cleared, ask };
}

/** One cache shared by every cell using the same lookup: results per query, labels per key. */
export class AutoCompleteSharedLookup<K = unknown> {
  private readonly results = new Map<
    string,
    readonly AutoCompleteLookupItem<K>[]
  >();
  hits = 0;
  misses = 0;

  constructor(
    private readonly search: (
      query: string,
    ) => Promise<readonly AutoCompleteLookupItem<K>[]>,
  ) {}

  async query(q: string): Promise<readonly AutoCompleteLookupItem<K>[]> {
    const hit = this.results.get(q);
    if (hit) {
      this.hits++;
      return hit;
    }
    this.misses++;
    const out = await this.search(q);
    this.results.set(q, out);
    return out;
  }

  clear(): void {
    this.results.clear();
  }
}

/** Sort key of a lookup cell: its label by default, its key when asked. */
export function autoCompleteSortValue<K>(
  item: AutoCompleteLookupItem<K> | undefined,
  by: 'label' | 'key' = 'label',
): string {
  if (!item) return '';
  return by === 'label' ? item.label : String(item.key);
}
