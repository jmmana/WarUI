import { describe, expect, it } from 'vitest';
import { memoryBackend } from './column-store/backends.js';
import { openColumnStore } from './column-store/column-store.js';
import { createColumnarEngine } from './columnar-engine/columnar-engine.js';
import { createGrid } from './create-grid.js';
import { reduceTs } from './storage-wiring.js';

const columns = [
  { id: 'id', type: 'i32' as const },
  { id: 'amount', type: 'f64' as const },
];
const row = (i: number) => ({ id: i, amount: i % 7 === 0 ? null : i * 1.5 });
const gridColumns = [{ id: 'id', field: 'id' }, { id: 'amount', field: 'amount' }] as const;

async function makeStore(rows: number) {
  const store = await openColumnStore({ name: 'wire', backend: memoryBackend(), columns, pageRows: 100, maxResidentBytes: 1 << 20 });
  store.append(Array.from({ length: rows }, (_, i) => row(i)));
  await store.commit();
  return store;
}
const expectedSum = (rows: number) => Array.from({ length: rows }, (_, i) => row(i).amount ?? 0).reduce((a, b) => a + b, 0);

describe('createGrid column store wiring (GRID-A01-F29)', () => {
  it('uses the store as the remote row source without a remoteSource option', async () => {
    const store = await makeStore(500);
    const api = createGrid<Record<string, unknown>>({ rows: [], columns: gridColumns, columnStore: store });
    api.requestWindow(120, 140);
    await new Promise((r) => setTimeout(r, 20));
    expect(api.getRemoteRow(130)).toEqual(row(130));
    expect(api.getTotalCount()).toBe(500);
    expect(api.getColumnStore()).toBe(store);
    api.dispose();
  });
  it('keeps the public API unchanged when no storage option is given', () => {
    const api = createGrid({ rows: [{ a: 1 }], columns: [{ id: 'a', field: 'a' }] });
    expect(api.getColumnStore()).toBeUndefined();
    expect(api.getColumnarEngine()).toBeUndefined();
    expect(api.getVisibleRows()).toHaveLength(1);
  });
});

describe('createGrid columnar engine wiring (GRID-A01-F30)', () => {
  for (const wasmBuild of ['js', 'wasm32', 'wasm64'] as const)
    it(`aggregates the whole store through the ${wasmBuild} engine and matches the TypeScript result`, async () => {
      const store = await makeStore(1_000);
      const engine = createColumnarEngine({ wasmBuild });
      const api = createGrid<Record<string, unknown>>({ rows: [], columns: gridColumns, columnStore: store, columnarEngine: engine });
      const viaEngine = await api.aggregateColumn('sum', 'amount');
      expect(viaEngine.via).toBe('engine');
      expect(viaEngine.value).toBeCloseTo(expectedSum(1_000), 6);
      const count = await api.aggregateColumn('count', 'amount');
      expect(count.value).toBe(1_000 - Math.floor(999 / 7) - 1);
      engine.dispose();
    });
  it('falls back to in-thread TypeScript when no engine is injected, for local rows too', async () => {
    const api = createGrid({ rows: [{ n: 3 }, { n: 4 }, { n: null }], columns: [{ id: 'n', field: 'n' }] });
    const r = await api.aggregateColumn('sum', 'n');
    expect(r).toMatchObject({ via: 'ts', value: 7 });
    expect((await api.aggregateColumn('max', 'n')).value).toBe(4);
    await expect(api.aggregateColumn('sum', 'nope')).rejects.toThrow(/unknown column/);
    expect(reduceTs('min', [null, 2, 1])).toBe(1);
  });
});
