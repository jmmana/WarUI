import { describe, expect, it } from 'vitest';
import { TreeDiagnostics } from './diagnostics.js';
import { TreeIndexer } from './indexer.js';

interface Row {
  id: number;
  name: string;
}

const makeRows = (count: number, prefix = 'Item'): Row[] =>
  Array.from({ length: count }, (_, i) => ({
    id: i,
    name: `${prefix} ${i}`,
  }));

const copy = (rows: Row[]): Row[] => rows.map((r) => ({ ...r }));

describe('TreeDiagnostics', () => {
  it('warns when keys are regenerated for unchanged content', async () => {
    let n = 0;
    const diagnostics = new TreeDiagnostics<Row>();
    const indexer = new TreeIndexer<Row>({
      getKey: () => `random-${n++}`,
      diagnostics,
    });
    const rows = makeRows(100);
    await indexer.load(rows);
    expect(diagnostics.getDiagnostics()).toEqual([]);
    await indexer.load(copy(rows));
    const [warning] = diagnostics.getDiagnostics();
    expect(warning?.code).toBe('unstable-keys');
    expect(warning?.message).toBe(
      'keys unstable: 100% of nodes replaced on reload',
    );
    expect(warning?.suggestion).not.toBe('');
    expect(diagnostics.reconcileStats?.added).toBe(100);
  });

  it('clears the warning once the key function is stable', async () => {
    let stable = false;
    let n = 0;
    const diagnostics = new TreeDiagnostics<Row>();
    const indexer = new TreeIndexer<Row>({
      getKey: (r) => (stable ? r.id : `random-${n++}`),
      diagnostics,
    });
    const rows = makeRows(50);
    await indexer.load(rows);
    await indexer.load(copy(rows));
    expect(diagnostics.getDiagnostics()).toHaveLength(1);
    stable = true;
    await indexer.load(copy(rows));
    await indexer.load(copy(rows));
    expect(diagnostics.getDiagnostics()).toEqual([]);
  });

  it('does not warn on a genuine full replacement with different content', async () => {
    const diagnostics = new TreeDiagnostics<Row>();
    const indexer = new TreeIndexer<Row>({
      getKey: (r) => r.id,
      diagnostics,
    });
    await indexer.load(makeRows(100, 'Old'));
    await indexer.load(
      makeRows(100, 'New').map((r) => ({ ...r, id: r.id + 1000 })),
    );
    expect(diagnostics.reconcileStats?.added).toBe(100);
    expect(diagnostics.getDiagnostics()).toEqual([]);
  });

  it('does not warn on a small diff with stable keys', async () => {
    const diagnostics = new TreeDiagnostics<Row>();
    const indexer = new TreeIndexer<Row>({
      getKey: (r) => r.id,
      diagnostics,
    });
    const rows = makeRows(100);
    await indexer.load(rows);
    await indexer.load(
      rows.map((r, i) => (i < 5 ? { ...r, name: 'edited' } : r)),
    );
    expect(diagnostics.getDiagnostics()).toEqual([]);
    expect(diagnostics.reconcileStats?.updated).toBe(5);
  });

  it('reports accessor misuse', async () => {
    const diagnostics = new TreeDiagnostics<{ id: string; parent?: string }>();
    const indexer = new TreeIndexer<{ id: string; parent?: string }>({
      getKey: (r) => r.id,
      getParentKey: (r) => r.parent,
      diagnostics,
    });
    await indexer.load([
      { id: 'a' },
      { id: 'a' },
      { id: '' },
      { id: 'b', parent: 'nope' },
    ]);
    expect(diagnostics.getDiagnostics().map((d) => d.code)).toEqual([
      'invalid-keys',
      'duplicate-keys',
      'orphan-rows',
    ]);
  });

  it('uses a custom fingerprint', async () => {
    let n = 0;
    const diagnostics = new TreeDiagnostics<Row>({
      fingerprint: (r) => r.name,
    });
    const indexer = new TreeIndexer<Row>({
      getKey: () => `k${n++}`,
      diagnostics,
    });
    await indexer.load(makeRows(10));
    await indexer.load(makeRows(10).map((r) => ({ ...r, id: r.id + 99 })));
    expect(diagnostics.getDiagnostics().map((d) => d.code)).toEqual([
      'unstable-keys',
    ]);
  });
});