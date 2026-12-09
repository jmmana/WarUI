import type { GridSort } from './state.js';

export const rowModelStages = [
  'source',
  'filter',
  'sort',
  'group',
  'flatten',
  'paginate',
  'visible',
] as const;

export type RowModelStage = (typeof rowModelStages)[number];

export interface GridPipelineDescriptor {
  readonly filterText?: { readonly columnId: string; readonly text: string };
  readonly groupColumn?: string;
  readonly pageIndex?: number;
  readonly pageSize?: number;
}

export interface GridPipeline<
  TRow extends object,
> extends GridPipelineDescriptor {
  readonly filter?: (row: TRow) => boolean;
  readonly groupBy?: (row: TRow) => string;
}

export type GridRowModel<TRow extends object> = Readonly<
  Record<RowModelStage, readonly TRow[]>
>;

function compare(left: unknown, right: unknown): number {
  if (Object.is(left, right)) return 0;
  if (left == null) return 1;
  if (right == null) return -1;
  if (typeof left === 'number' && typeof right === 'number')
    return left < right ? -1 : left > right ? 1 : 0;
  if (typeof left === 'string' && typeof right === 'string')
    return left < right ? -1 : left > right ? 1 : 0;
  return 0;
}

/** @internal */
export function sortRows<TRow extends object>(
  rows: readonly TRow[],
  sort: readonly GridSort[],
  value: (row: TRow, columnId: string) => unknown,
  defaultNulls?: 'first' | 'last',
): readonly TRow[] {
  if (!sort.length) return rows;
  return rows
    .map((row) => ({
      row,
      values: sort.map(({ columnId }) => value(row, columnId)),
    }))
    .sort((a, b) => {
      for (const [index, clause] of sort.entries()) {
        const left = a.values[index];
        const right = b.values[index];
        const nulls = clause.nulls ?? defaultNulls;
        if (nulls) {
          const leftNull = left == null;
          const rightNull = right == null;
          if (leftNull && rightNull) continue;
          if (leftNull || rightNull) {
            const nullFirst = nulls === 'first';
            return leftNull === nullFirst ? -1 : 1;
          }
        }
        const order = compare(left, right);
        if (order) return clause.direction === 'asc' ? order : -order;
      }
      return 0;
    })
    .map(({ row }) => row);
}

/** @internal */
export function groupRows<TRow extends object>(
  rows: readonly TRow[],
  by: GridPipeline<TRow>['groupBy'],
): readonly TRow[] {
  if (!by) return rows;
  const groups = new Map<string, TRow[]>();
  for (const row of rows) {
    const key = by(row);
    const group = groups.get(key);
    if (group) group.push(row);
    else groups.set(key, [row]);
  }
  return [...groups.values()].flat();
}

/** @internal */
export function createPipeline<TRow extends object>(
  value: (row: TRow, column: string) => unknown,
  notify: (stages: readonly RowModelStage[]) => void,
  freeze: <T extends object>(value: T) => T,
  defaultNulls?: 'first' | 'last',
  manualSort = false,
) {
  interface Stage {
    readonly keys: readonly unknown[];
    readonly rows: readonly TRow[];
  }
  let model: GridRowModel<TRow> | undefined;
  let cache = new Map<RowModelStage, Stage>();
  let computing = false;

  return {
    read(
      source: readonly TRow[],
      sort: readonly GridSort[],
      config: GridPipeline<TRow>,
    ): GridRowModel<TRow> {
      if (computing) {
        if (!model) throw new Error('The first row model is still computing.');
        return model;
      }
      const next = new Map<RowModelStage, Stage>();
      const changed: RowModelStage[] = [];
      const run = (
        name: RowModelStage,
        keys: readonly unknown[],
        compute: () => readonly TRow[],
      ): Stage => {
        let result = cache.get(name);
        if (!result || keys.some((key, index) => key !== result?.keys[index])) {
          result = { keys, rows: freeze(compute()) };
          changed.push(name);
        }
        next.set(name, result);
        return result;
      };
      computing = true;
      try {
        const raw = run('source', [source], () => source);
        const descriptor = config.filterText;
        const filtered = run(
          'filter',
          [raw, config.filter, descriptor?.columnId, descriptor?.text],
          () => {
            const query = descriptor?.text.toLowerCase();
            if (descriptor && query) {
              return raw.rows.filter((row) => {
                const data = value(row, descriptor.columnId);
                return (
                  (typeof data === 'string' || typeof data === 'number') &&
                  String(data).toLowerCase().includes(query)
                );
              });
            }
            return config.filter ? raw.rows.filter(config.filter) : raw.rows;
          },
        );
        const sorted = run('sort', [filtered, sort], () =>
          manualSort
            ? filtered.rows
            : sortRows(filtered.rows, sort, value, defaultNulls),
        );
        const groupColumn = config.groupColumn;
        const grouped = run(
          'group',
          [sorted, config.groupBy, groupColumn],
          () => {
            const key =
              groupColumn === undefined
                ? config.groupBy
                : (row: TRow) => {
                    const data = value(row, groupColumn);
                    return typeof data === 'string' || typeof data === 'number'
                      ? String(data)
                      : '';
                  };
            return groupRows(sorted.rows, key);
          },
        );
        const flattened = run('flatten', [grouped], () => grouped.rows);
        const paginated = run(
          'paginate',
          [flattened, config.pageIndex, config.pageSize],
          () => {
            if (config.pageSize === undefined) return flattened.rows;
            const start = (config.pageIndex ?? 0) * config.pageSize;
            return flattened.rows.slice(start, start + config.pageSize);
          },
        );
        const visible = run('visible', [paginated], () => paginated.rows);
        if (!model || changed.length)
          model = freeze({
            source: raw.rows,
            filter: filtered.rows,
            sort: sorted.rows,
            group: grouped.rows,
            flatten: flattened.rows,
            paginate: paginated.rows,
            visible: visible.rows,
          });
        cache = next;
      } finally {
        computing = false;
      }
      const result = model;
      if (changed.length) notify(freeze(changed));
      return result;
    },
    clear(): void {
      cache.clear();
      model = undefined;
    },
  };
}
