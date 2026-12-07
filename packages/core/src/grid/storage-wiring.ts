import type { ColumnStore } from './column-store/column-store.js';
import type { AggregateOp } from './columnar-engine/wasm-kernel.js';
import type { ColumnarEngine, QueryResult } from './columnar-engine/columnar-engine.js';
import type { RemoteSource } from './remote.js';

/** Minimal slice of the grid that the storage wiring needs. */
export interface StorageHost<TRow extends object> {
  getColumns(): readonly { readonly id: string; readonly field?: unknown }[];
  getVisibleRows(): readonly TRow[];
  getCellValue(row: TRow, columnId: string): unknown;
}

export interface StorageOptions {
  /** GRID-A01-F29: an opened column store (memory, OPFS or native bridge). Used as the remote row source when no `remoteSource` is set. Pass `rows: []`. */
  readonly columnStore?: ColumnStore;
  /** GRID-A01-F30: a columnar engine (wasm64, wasm32 or the TypeScript fallback, chosen by the engine). Used by `aggregateColumn`. */
  readonly columnarEngine?: ColumnarEngine;
}

export interface AggregateOutcome {
  readonly value: number | null;
  /** 'engine' ran in the columnar engine; 'ts' used the in-thread TypeScript reduction. */
  readonly via: 'engine' | 'ts';
  /** Engine build (wasm64, wasm32, js) when via is 'engine'. */
  readonly build?: QueryResult['build'];
  readonly elapsedMs: number;
}

export interface StorageApi {
  getColumnStore(): ColumnStore | undefined;
  getColumnarEngine(): ColumnarEngine | undefined;
  /** Aggregates a numeric column over every row (the whole store in column-store mode, the visible rows otherwise). */
  aggregateColumn(op: AggregateOp, columnId: string): Promise<AggregateOutcome>;
}

const CHUNK = 5_000;

/** Adapts an opened store to the remote row-model contract without importing the store implementation. */
export function storeRemoteSource<TRow extends object>(store: ColumnStore): RemoteSource<TRow> {
  return {
    async fetchWindow({ startIndex, endIndex, signal }) {
      const rows = await store.readRows(startIndex, endIndex - startIndex, { signal });
      return { rows: rows as unknown as readonly TRow[], totalCount: store.getRowCount(), countKind: 'exact' };
    },
  };
}

export function reduceTs(op: AggregateOp, values: readonly (number | null)[]): number | null {
  let acc: number | null = null;
  let count = 0;
  for (const v of values) {
    if (v === null || !Number.isFinite(v)) continue;
    count += 1;
    acc = acc === null ? v : op === 'sum' ? acc + v : op === 'min' ? Math.min(acc, v) : op === 'max' ? Math.max(acc, v) : acc;
  }
  return op === 'count' ? count : acc;
}

export function createStorageApi<TRow extends object>(host: StorageHost<TRow>, options: StorageOptions): StorageApi {
  const { columnStore: store, columnarEngine: engine } = options;
  let loaded: { key: string; column: string } | undefined;

  async function readColumn(columnId: string): Promise<{ values: (number | null)[]; key: string }> {
    const def = host.getColumns().find((c) => c.id === columnId);
    if (!def) throw new RangeError(`unknown column "${columnId}"`);
    const toNum = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);
    if (store) {
      const field = typeof def.field === 'string' ? def.field : columnId;
      const out: (number | null)[] = [];
      const total = store.getRowCount();
      for (let at = 0; at < total; at += CHUNK) {
        const rows = await store.readRows(at, Math.min(CHUNK, total - at));
        for (const r of rows) out.push(toNum((r as Record<string, unknown>)[field]));
      }
      return { values: out, key: `store:${store.getStorageStats().committedVersion}:${total}` };
    }
    const rows = host.getVisibleRows();
    return { values: rows.map((r) => toNum(host.getCellValue(r, columnId))), key: `rows:${Math.random()}` };
  }

  return {
    getColumnStore: () => store,
    getColumnarEngine: () => engine,
    async aggregateColumn(op, columnId) {
      const t0 = performance.now();
      const { values, key } = await readColumn(columnId);
      if (!engine) return { value: reduceTs(op, values), via: 'ts', elapsedMs: performance.now() - t0 };
      if (!loaded || loaded.key !== key || loaded.column !== columnId) {
        await engine.load({ [columnId]: values });
        loaded = { key, column: columnId };
      }
      const r = await engine.query({ op, column: columnId }).result;
      return { value: r.value, via: 'engine', build: r.build, elapsedMs: r.elapsedMs };
    },
  };
}
