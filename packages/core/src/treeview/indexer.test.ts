import { describe, expect, it } from 'vitest';
import { TreeIndexer } from './indexer.js';

interface Row {
  id: string;
  parent?: string | undefined;
  name: string;
}

const makeRows = (count: number): Row[] =>
  Array.from({ length: count }, (_, i) => ({ id: `r${i}`, name: `Row ${i}` }));

const fakeClock = () => {
  let t = 0;
  return () => t++;
};

describe('TreeIndexer', () => {
  it('indexes a parent-key list and attaches orphans to the root', async () => {
    const indexer = new TreeIndexer<Row>({
      getKey: (r) => r.id,
      getParentKey: (r) => r.parent,
    });
    await indexer.load([
      { id: 'a', name: 'A' },
      { id: 'b', parent: 'a', name: 'B' },
      { id: 'c', parent: 'a', name: 'C' },
      { id: 'd', parent: 'missing', name: 'D' },
    ]);
    const index = indexer.index;
    expect(index?.children.get(undefined)).toEqual(['a', 'd']);
    expect(index?.children.get('a')).toEqual(['b', 'c']);
    expect(indexer.reconcileStats?.orphans).toBe(1);
    expect(indexer.ready).toBe(true);
  });

  it('skips invalid and duplicate keys and counts them', async () => {
    const indexer = new TreeIndexer<Row>({ getKey: (r) => r.id });
    await indexer.load([
      { id: 'a', name: 'first' },
      { id: 'a', name: 'second' },
      { id: '', name: 'blank' },
    ]);
    expect(indexer.reconcileStats).toMatchObject({
      total: 1,
      duplicates: 1,
      invalid: 1,
    });
    expect(indexer.index?.entries.get('a')?.item.name).toBe('first');
  });

  it('reconciles added, removed, updated and unchanged rows', async () => {
    const indexer = new TreeIndexer<Row>({ getKey: (r) => r.id });
    const first = makeRows(100);
    await indexer.load(first);
    const next: Row[] = [
      ...first.slice(0, 5).map((r) => ({ ...r, name: 'changed' })),
      ...first.slice(5, 95),
      ...makeRows(105).slice(100),
    ];
    await indexer.load(next);
    expect(indexer.reconcileStats).toMatchObject({
      total: 100,
      added: 5,
      removed: 5,
      updated: 5,
      unchanged: 90,
    });
  });

  it('does not yield in sync mode', async () => {
    let yields = 0;
    const indexer = new TreeIndexer<Row>({
      getKey: (r) => r.id,
      indexingMode: 'sync',
      now: fakeClock(),
      yieldToMain: async () => {
        yields++;
      },
    });
    await indexer.load(makeRows(1000));
    expect(yields).toBe(0);
    expect(indexer.reconcileStats?.chunks).toBe(1);
  });

  it('yields in chunked mode and reports increasing progress', async () => {
    let yields = 0;
    const progress: number[] = [];
    const indexer = new TreeIndexer<Row>({
      getKey: (r) => r.id,
      indexingMode: 'chunked',
      chunkBudgetMs: 8,
      now: fakeClock(),
      yieldToMain: async () => {
        yields++;
      },
      onProgress: (p) => progress.push(p),
    });
    await indexer.load(makeRows(1000));
    expect(yields).toBeGreaterThan(0);
    expect(indexer.reconcileStats?.chunks).toBe(yields + 1);
    expect(progress[0]).toBe(0);
    expect(progress.at(-1)).toBe(1);
    expect(progress).toEqual([...progress].sort((a, b) => a - b));
    expect(indexer.indexProgress).toBe(1);
  });

  it('is busy only during the initial index', async () => {
    const seen: boolean[] = [];
    const indexer: TreeIndexer<Row> = new TreeIndexer<Row>({
      getKey: (r) => r.id,
      indexingMode: 'chunked',
      chunkBudgetMs: 0,
      yieldToMain: async () => {
        seen.push(indexer.busy);
      },
    });
    await indexer.load(makeRows(100));
    expect(seen.length).toBeGreaterThan(0);
    expect(seen.every(Boolean)).toBe(true);
    expect(indexer.busy).toBe(false);
    seen.length = 0;
    await indexer.load(makeRows(100));
    expect(seen.length).toBeGreaterThan(0);
    expect(seen.every((busy) => !busy)).toBe(true);
  });

  it('cancels stale work when a new snapshot arrives', async () => {
    const indexer = new TreeIndexer<Row>({
      getKey: (r) => r.id,
      indexingMode: 'chunked',
      chunkBudgetMs: 0,
      yieldToMain: () => Promise.resolve(),
    });
    const stale = indexer.load(makeRows(100));
    const fresh = indexer.load(makeRows(10));
    expect(await stale).toBe(false);
    expect(await fresh).toBe(true);
    expect(indexer.index?.entries.size).toBe(10);
    expect(indexer.ready).toBe(true);
  });

  it('keeps the previous index when a load is cancelled', async () => {
    const indexer = new TreeIndexer<Row>({
      getKey: (r) => r.id,
      indexingMode: 'chunked',
      chunkBudgetMs: 0,
      yieldToMain: () => Promise.resolve(),
    });
    await indexer.load(makeRows(10));
    const pending = indexer.load(makeRows(100));
    indexer.cancel();
    expect(await pending).toBe(false);
    expect(indexer.index?.entries.size).toBe(10);
    expect(indexer.ready).toBe(true);
  });

  it('applies queued actions once indexing completes', async () => {
    const indexer = new TreeIndexer<Row>({
      getKey: (r) => r.id,
      indexingMode: 'chunked',
      chunkBudgetMs: 0,
      yieldToMain: () => Promise.resolve(),
    });
    const calls: string[] = [];
    const loading = indexer.load(makeRows(100));
    indexer.whenReady(() => calls.push('expand'));
    expect(calls).toEqual([]);
    await loading;
    expect(calls).toEqual(['expand']);
    indexer.whenReady(() => calls.push('now'));
    expect(calls).toEqual(['expand', 'now']);
  });

  it('keeps the index size stable across 20 reloads', async () => {
    const indexer = new TreeIndexer<Row>({ getKey: (r) => r.id });
    for (let i = 0; i < 20; i++) await indexer.load(makeRows(500));
    expect(indexer.index?.entries.size).toBe(500);
    expect(indexer.reconcileStats?.added).toBe(0);
  });

  it('rejects and recovers when an accessor throws', async () => {
    let fail = true;
    const indexer = new TreeIndexer<Row>({
      getKey: (r) => {
        if (fail) throw new Error('boom');
        return r.id;
      },
    });
    await expect(indexer.load(makeRows(3))).rejects.toThrow('boom');
    expect(indexer.ready).toBe(false);
    fail = false;
    await indexer.load(makeRows(3));
    expect(indexer.ready).toBe(true);
  });
});