import {
  createGrid,
  GridConfigError,
  type ColumnDef,
  type GridApi,
} from './create-grid.js';
import { summarize, type SampleSummary } from './sample-stats.js';

/** Name of the scenario card. */
export const standardScenarioName = 'standard-10k-20';

/** Fixed execution order of the suite. */
export const standardOperations = [
  'render',
  'sort',
  'filter',
  'group',
  'edit',
] as const;
export type StandardOperation = (typeof standardOperations)[number];

export type StandardColumnMix = 'text-heavy' | 'numeric-heavy' | 'mixed';

export type StandardRow = { id: number } & Record<
  string,
  string | number | null
>;

/** Start and end `performance.mark` names of each operation. */
export const operationTimingMarkers: Readonly<
  Record<StandardOperation, { readonly start: string; readonly end: string }>
> = Object.freeze(
  Object.fromEntries(
    standardOperations.map((op) => [
      op,
      Object.freeze({
        start: `wargrid:standard:${op}:start`,
        end: `wargrid:standard:${op}:end`,
      }),
    ]),
  ),
) as Record<StandardOperation, { start: string; end: string }>;

export interface StandardDatasetOptions {
  /** Defaults to 42. */
  readonly datasetSeed?: number;
  /** Defaults to 'mixed'. */
  readonly mix?: StandardColumnMix;
  /** Defaults to 10000. */
  readonly rows?: number;
}

export interface StandardDataset {
  readonly seed: number;
  readonly mix: StandardColumnMix;
  readonly rows: readonly StandardRow[];
  readonly columns: readonly ColumnDef<StandardRow>[];
  readonly columnTypes: readonly ('text' | 'numeric')[];
}

const words = [
  'amber',
  'birch',
  'cedar',
  'dune',
  'ember',
  'fjord',
  'glade',
  'harbor',
  'iris',
  'jade',
];

/** Filter text that matches about 10% of rows of column c0. */
export const standardFilterText = 'amber';

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const shares: Record<StandardColumnMix, number> = {
  'text-heavy': 0.25,
  'numeric-heavy': 0.75,
  mixed: 0.5,
};

/**
 * Deterministic 20-column dataset. Column c0 is distinct text (filter target),
 * c1 is numeric with about 2% nulls (sort target), c2 has 50 distinct values
 * (group target). Only integer arithmetic feeds the generator, so the same seed
 * gives byte-identical data in every engine.
 */
export function createStandardDataset(
  options: StandardDatasetOptions = {},
): StandardDataset {
  const seed = options.datasetSeed ?? 42;
  const mix = options.mix ?? 'mixed';
  const count = options.rows ?? 10_000;
  if (!Number.isSafeInteger(seed))
    throw new GridConfigError('datasetSeed', 'expected an integer');
  if (!(mix in shares))
    throw new GridConfigError(
      'mix',
      'expected "text-heavy", "numeric-heavy" or "mixed"',
    );
  if (!Number.isSafeInteger(count) || count < 0 || count > 1_000_000)
    throw new GridConfigError('rows', 'expected an integer from 0 to 1000000');
  const share = shares[mix];
  const types: ('text' | 'numeric')[] = ['text', 'numeric', 'text'];
  for (let i = 3; i < 20; i++)
    types.push(
      Math.floor((i + 1) * share) > Math.floor(i * share) ? 'numeric' : 'text',
    );
  const rng = mulberry32(seed);
  const shift = Math.floor(rng() * 50);
  const rows: StandardRow[] = [];
  for (let r = 0; r < count; r++) {
    const row: Record<string, string | number | null> = { id: r };
    for (let c = 0; c < 20; c++) {
      const key = `c${c}`;
      const draw = rng();
      if (c === 0)
        row[key] = `${words[Math.floor(draw * words.length)] ?? 'amber'} ${r}`;
      else if (c === 1)
        row[key] = draw < 0.02 ? null : Math.floor(rng() * 100000);
      else if (c === 2)
        row[key] = `group-${String((r + shift) % 50).padStart(2, '0')}`;
      else if (types[c] === 'numeric') row[key] = Math.floor(draw * 100000);
      else
        row[key] =
          `${words[Math.floor(draw * words.length)] ?? 'amber'}-${Math.floor(rng() * 1000)}`;
    }
    rows.push(row as StandardRow);
  }
  const columns = types.map((_, c) => ({
    id: `c${c}`,
    header: `Column ${c + 1}`,
    field: `c${c}`,
    sortable: true,
  })) as ColumnDef<StandardRow>[];
  return { seed, mix, rows, columns, columnTypes: types };
}

/** Canonical text of the rows, for byte-for-byte comparison. */
export function serializeStandardDataset(dataset: StandardDataset): string {
  return JSON.stringify(dataset.rows);
}

export interface StandardSuiteOptions extends StandardDatasetOptions {
  /** Defaults to all five, always run in the documented order. */
  readonly operations?: readonly StandardOperation[];
  /** Measured iterations per operation. Defaults to 10. */
  readonly iterations?: number;
  /** Discarded iterations per operation. Defaults to 1. */
  readonly warmup?: number;
  /** Column toggled by the sort operation. Defaults to 'c1'. */
  readonly sortColumn?: string;
  /** Column of the contains filter. Defaults to 'c0'. */
  readonly filterColumn?: string;
  /** Defaults to 'amber'. */
  readonly filterText?: string;
  /** Column used by the group operation. Defaults to 'c2'. */
  readonly groupColumn?: string;
  /** Where grids are mounted. Defaults to an off-screen element; headless without a document. */
  readonly container?: HTMLElement;
  readonly now?: () => number;
  /** Resolves after the next committed paint. */
  readonly nextPaint?: () => Promise<void>;
  /** Receives each marker name as it is set. */
  readonly onMarker?: (name: string) => void;
  readonly onProgress?: (operation: StandardOperation) => void;
  readonly signal?: AbortSignal;
}

export interface StandardOperationResult {
  readonly operation: StandardOperation;
  readonly unit: 'ms';
  readonly summary: SampleSummary;
  /** Rows (or groups for group) shown after the last measured iteration. */
  readonly resultRows: number;
}

export interface StandardSuiteResult {
  readonly scenario: typeof standardScenarioName;
  readonly seed: number;
  readonly mix: StandardColumnMix;
  readonly rows: number;
  readonly columns: number;
  readonly status: 'complete' | 'incomplete';
  readonly results: readonly StandardOperationResult[];
}

const defaultNextPaint = () =>
  new Promise<void>((resolve) => {
    const done = () => void setTimeout(resolve, 0);
    if (typeof requestAnimationFrame === 'function')
      requestAnimationFrame(done);
    else setTimeout(resolve, 0);
  });

function mountView(
  container: HTMLElement,
  grid: GridApi<StandardRow>,
  columns: readonly ColumnDef<StandardRow>[],
): () => void {
  const doc = container.ownerDocument;
  const root = doc.createElement('div');
  root.setAttribute('role', 'grid');
  root.setAttribute('aria-label', 'Standard suite grid');
  const paint = () => {
    const lines: HTMLElement[] = [];
    const head = doc.createElement('div');
    head.setAttribute('role', 'row');
    for (const column of columns) {
      const cell = doc.createElement('span');
      cell.setAttribute('role', 'columnheader');
      cell.textContent = column.header ?? column.id;
      head.append(cell);
    }
    lines.push(head);
    const groupBy = grid.getGroupBy();
    if (groupBy.length) {
      for (const group of grid.getGroupedRows().slice(0, 30)) {
        const line = doc.createElement('div');
        line.setAttribute('role', 'row');
        const cell = doc.createElement('span');
        cell.setAttribute('role', 'gridcell');
        cell.textContent = `${String(group.key)} (${group.childCount})`;
        line.append(cell);
        lines.push(line);
      }
    } else {
      for (const row of grid.getVisibleRows().slice(0, 30)) {
        const line = doc.createElement('div');
        line.setAttribute('role', 'row');
        for (const column of columns) {
          const cell = doc.createElement('span');
          cell.setAttribute('role', 'gridcell');
          const value = grid.getCellValue(row, column.id);
          cell.textContent =
            typeof value === 'string' || typeof value === 'number'
              ? String(value)
              : '';
          line.append(cell);
        }
        lines.push(line);
      }
    }
    root.replaceChildren(...lines);
  };
  const stop = grid.subscribe((s) => s.version, paint);
  paint();
  container.append(root);
  return () => {
    stop();
    root.remove();
  };
}

/**
 * Runs render, sort, filter, group and edit in the documented order. Every
 * iteration mounts a fresh grid. Measurement starts at the API call (the mount
 * for render) and ends at the next committed paint.
 */
export async function runStandardSuite(
  options: StandardSuiteOptions = {},
): Promise<StandardSuiteResult> {
  const requested = options.operations ?? standardOperations;
  if (!requested.length)
    throw new GridConfigError('operations', 'expected at least one operation');
  for (const op of requested)
    if (!(standardOperations as readonly string[]).includes(op))
      throw new GridConfigError('operations', `unknown operation "${op}"`);
  const iterations = options.iterations ?? 10;
  const warmup = options.warmup ?? 1;
  if (!Number.isSafeInteger(iterations) || iterations < 1)
    throw new GridConfigError('iterations', 'expected a positive integer');
  if (!Number.isSafeInteger(warmup) || warmup < 0)
    throw new GridConfigError('warmup', 'expected a non-negative integer');
  const dataset = createStandardDataset(options);
  const now = options.now ?? (() => performance.now());
  const nextPaint = options.nextPaint ?? defaultNextPaint;
  const sortColumn = options.sortColumn ?? 'c1';
  const filterColumn = options.filterColumn ?? 'c0';
  const filterText = options.filterText ?? standardFilterText;
  const groupColumn = options.groupColumn ?? 'c2';
  const mark = (name: string) => {
    try {
      performance.mark(name);
    } catch {
      // Marks are optional.
    }
    options.onMarker?.(name);
  };
  const ordered = standardOperations.filter((op) => requested.includes(op));
  const results: StandardOperationResult[] = [];
  let aborted = false;

  const iterate = async (op: StandardOperation) => {
    let host = options.container;
    let own: HTMLElement | undefined;
    if (!host && typeof document !== 'undefined') {
      own = document.createElement('div');
      own.style.cssText =
        'position:fixed;left:-10000px;top:0;width:800px;height:400px;overflow:auto';
      document.body.append(own);
      host = own;
    }
    let grid: GridApi<StandardRow> | undefined;
    let unmount: (() => void) | undefined;
    const create = () => {
      grid = createGrid<StandardRow>({
        rows: dataset.rows,
        columns: dataset.columns,
        getRowId: (row) => row.id,
        batching: 'sync',
        development: false,
        defaultColDef: { sortable: true },
      });
      if (host) unmount = mountView(host, grid, dataset.columns);
    };
    try {
      let start: number;
      if (op === 'render') {
        mark(operationTimingMarkers.render.start);
        start = now();
        create();
      } else {
        create();
        await nextPaint();
        const g = grid as GridApi<StandardRow>;
        mark(operationTimingMarkers[op].start);
        start = now();
        if (op === 'sort') g.toggleSort(sortColumn);
        else if (op === 'filter')
          g.setPipeline({
            filterText: { columnId: filterColumn, text: filterText },
          });
        else if (op === 'group') g.setGroupBy([groupColumn]);
        else {
          const rows = [...g.getState().rows];
          const first = rows[0];
          if (first) rows[0] = { ...first, c0: 'edited value' };
          g.setRows(rows);
        }
      }
      await nextPaint();
      const durationMs = now() - start;
      mark(operationTimingMarkers[op].end);
      const g = grid as GridApi<StandardRow>;
      const shown =
        op === 'group' ? g.getGroupedRows().length : g.getRowCount();
      return { durationMs, shown, status: 'ok' as const };
    } catch {
      return { durationMs: 0, shown: 0, status: 'error' as const };
    } finally {
      unmount?.();
      if (grid && !grid.isDisposed()) grid.dispose();
      own?.remove();
    }
  };

  for (const op of ordered) {
    if (options.signal?.aborted) {
      aborted = true;
      break;
    }
    options.onProgress?.(op);
    const samples: {
      durationMs: number;
      status: 'ok' | 'error';
      warmup: boolean;
    }[] = [];
    let shown = 0;
    for (let i = 0; i < warmup + iterations; i++) {
      const out = await iterate(op);
      const isWarmup = i < warmup;
      samples.push({
        durationMs: out.durationMs,
        status: out.status,
        warmup: isWarmup,
      });
      if (!isWarmup) shown = out.shown;
    }
    results.push({
      operation: op,
      unit: 'ms',
      summary: summarize(samples),
      resultRows: shown,
    });
  }
  return {
    scenario: standardScenarioName,
    seed: dataset.seed,
    mix: dataset.mix,
    rows: dataset.rows.length,
    columns: dataset.columns.length,
    status: aborted ? 'incomplete' : 'complete',
    results,
  };
}
