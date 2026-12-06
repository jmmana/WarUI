import { aggregateGroup, type GridAggregator } from './aggregation.js';
import { GridConfigError, type GridApi } from './create-grid.js';
import { formatCellText } from './local-data.js';

export interface PivotColumnsColumnDef {
  readonly id: string;
  readonly enablePivot?: boolean;
  readonly enableValue?: boolean;
}

export interface PivotColumnsValueDef {
  readonly columnId: string;
  /** Defaults to 'sum'. */
  readonly aggregate?: GridAggregator;
  /** Label of the value, such as "Revenue". Defaults to the column id. */
  readonly label?: string;
}

export interface PivotHeaderLabelParams {
  readonly keyPath: readonly string[];
  readonly valueField: string;
  readonly aggregate: GridAggregator;
  /** For example "Revenue (Sum)". */
  readonly valueLabel: string;
}

/** Compares two key values at one level of the column zone. */
export type PivotColumnKeyComparator = (
  a: string,
  b: string,
  level: number,
) => number;

export interface PivotResultColumn {
  /** Deterministic, escaped id: `pivot:<key>|<key>:<valueField>`. */
  readonly id: string;
  readonly keyPath: readonly string[];
  readonly valueField: string;
  readonly aggregate: GridAggregator;
  readonly valueLabel: string;
  /** Header text from `columnHeaderLabel`, or the accessible name. */
  readonly header: string;
  /** Key path plus value, such as "2023, Q2, Revenue (Sum)". */
  readonly ariaLabel: string;
}

export interface PivotHeaderCell {
  readonly label: string;
  /** aria-colspan. */
  readonly colSpan: number;
  /** 1-based aria-colindex of the first column the cell covers. */
  readonly colIndex: number;
}

export interface PivotHeaderGroups {
  /** One list per column field, outermost first. */
  readonly groups: readonly (readonly PivotHeaderCell[])[];
  /** The leaf row: one cell per result column. */
  readonly leaf: readonly PivotHeaderCell[];
}

/** Payload of `onPivotResultColumnsChange`. */
export interface PivotResultColumnsChange {
  readonly previous: readonly string[];
  readonly columns: readonly PivotResultColumn[];
  readonly added: readonly string[];
  readonly removed: readonly string[];
}

export interface PivotColumnsOptions {
  readonly pivot?: {
    /** Column zone fields, outermost first. */
    readonly columns?: readonly string[];
    readonly valueFields?: readonly PivotColumnsValueDef[];
    readonly columnKeyComparator?: PivotColumnKeyComparator;
    readonly columnHeaderLabel?: (params: PivotHeaderLabelParams) => string;
    /** Key label of null, undefined and empty values. Defaults to '(blank)'. */
    readonly blankLabel?: string;
  };
  readonly columns?: readonly PivotColumnsColumnDef[];
  readonly onPivotResultColumnsChange?: (
    event: PivotResultColumnsChange,
  ) => void;
}

export interface PivotColumns<TRow extends object = object> {
  getPivotColumns(): readonly string[];
  setPivotColumns(ids: readonly string[]): void;
  setColumnKeyComparator(
    comparator: PivotColumnKeyComparator | undefined,
  ): void;
  /** Result columns in left-to-right order. */
  getPivotResultColumns(): readonly PivotResultColumn[];
  /** Nested header cells with aria-colspan and aria-colindex values. */
  getPivotHeaderGroups(): PivotHeaderGroups;
  /** Aggregate of the given rows for one result column (rows of other keys are ignored). */
  getColumnValue(rows: readonly TRow[], columnId: string): number | undefined;
  /** Recomputes the result columns after a change the grid cannot see. */
  refresh(): void;
  onPivotResultColumnsChange(
    listener: (event: PivotResultColumnsChange) => void,
  ): () => void;
  dispose(): void;
}

const encode = (text: string): string =>
  encodeURIComponent(text).replace(/\./g, '%2E');

const capitalize = (text: string): string =>
  text.charAt(0).toUpperCase() + text.slice(1);

/** Default order: blank last, numbers numerically, otherwise by code unit. */
function defaultComparator(blank: string): PivotColumnKeyComparator {
  return (a, b) => {
    if (a === b) return 0;
    if (a === blank) return 1;
    if (b === blank) return -1;
    const na = Number(a);
    const nb = Number(b);
    if (
      a.trim() !== '' &&
      b.trim() !== '' &&
      Number.isFinite(na) &&
      Number.isFinite(nb) &&
      na !== nb
    )
      return na - nb;
    return a < b ? -1 : a > b ? 1 : 0;
  };
}

/** Dynamic result columns of a pivot column zone. It only reads the grid. */
export function createPivotColumns<TRow extends object>(
  api: GridApi<TRow>,
  options: PivotColumnsOptions = {},
): PivotColumns<TRow> {
  const known = new Set(api.getColumns().map((c) => c.id));
  const flags = new Map<string, PivotColumnsColumnDef>();
  (options.columns ?? []).forEach((def, i) => {
    if (!known.has(def.id))
      throw new GridConfigError(
        `columns[${i}].id`,
        `unknown column "${def.id}"`,
      );
    flags.set(def.id, def);
  });
  const checkFields = (ids: readonly string[], path: string) => {
    const seen = new Set<string>();
    ids.forEach((id, i) => {
      if (!known.has(id))
        throw new GridConfigError(`${path}[${i}]`, `unknown column "${id}"`);
      if (flags.get(id)?.enablePivot !== true)
        throw new GridConfigError(
          `${path}[${i}]`,
          `column "${id}" does not allow enablePivot`,
        );
      if (seen.has(id))
        throw new GridConfigError(`${path}[${i}]`, `duplicate field "${id}"`);
      seen.add(id);
    });
  };
  const cfg = options.pivot ?? {};
  let fields: string[] = [...(cfg.columns ?? [])];
  checkFields(fields, 'pivot.columns');
  const values = [...(cfg.valueFields ?? [])];
  values.forEach((v, i) => {
    if (!known.has(v.columnId))
      throw new GridConfigError(
        `pivot.valueFields[${i}]`,
        `unknown column "${v.columnId}"`,
      );
    if (flags.get(v.columnId)?.enableValue !== true)
      throw new GridConfigError(
        `pivot.valueFields[${i}]`,
        `column "${v.columnId}" does not allow enableValue`,
      );
  });
  const blank = cfg.blankLabel ?? '(blank)';
  let comparator: PivotColumnKeyComparator =
    cfg.columnKeyComparator ?? defaultComparator(blank);
  if (typeof comparator !== 'function')
    throw new GridConfigError(
      'pivot.columnKeyComparator',
      'expected a function',
    );
  const labeler = cfg.columnHeaderLabel;
  const listeners = new Set<(event: PivotResultColumnsChange) => void>();
  if (options.onPivotResultColumnsChange)
    listeners.add(options.onPivotResultColumnsChange);

  const keyOf = (row: TRow): string[] =>
    fields.map((id) => {
      const v = api.getCellValue(row, id);
      return v === null || v === undefined || v === ''
        ? blank
        : formatCellText(v);
    });

  let columns: readonly PivotResultColumn[] = [];
  let byId = new Map<string, PivotResultColumn>();

  const build = (): PivotResultColumn[] => {
    const paths = new Map<string, string[]>();
    for (const row of api.getState().rows) {
      const path = keyOf(row);
      const k = JSON.stringify(path);
      if (!paths.has(k)) paths.set(k, path);
    }
    const sorted = [...paths.values()].sort((a, b) => {
      for (let i = 0; i < a.length; i++) {
        const c = comparator(a[i] as string, b[i] as string, i);
        if (c) return c;
      }
      return 0;
    });
    const out: PivotResultColumn[] = [];
    for (const path of sorted) {
      for (const v of values) {
        const aggregate = v.aggregate ?? 'sum';
        const valueLabel = `${v.label ?? v.columnId} (${capitalize(aggregate)})`;
        const ariaLabel = [...path, valueLabel].join(', ');
        let header = ariaLabel;
        if (labeler) {
          try {
            const text = labeler({
              keyPath: path,
              valueField: v.columnId,
              aggregate,
              valueLabel,
            });
            if (typeof text === 'string' && text) header = text;
          } catch (error) {
            console.error(error);
          }
        }
        out.push(
          Object.freeze({
            id: `pivot:${path.map(encode).join('|')}:${encode(v.columnId)}`,
            keyPath: Object.freeze([...path]),
            valueField: v.columnId,
            aggregate,
            valueLabel,
            header,
            ariaLabel,
          }),
        );
      }
    }
    return out;
  };

  const recompute = (notify: boolean) => {
    const next = build();
    const before = columns.map((c) => c.id);
    const after = next.map((c) => c.id);
    columns = Object.freeze(next);
    byId = new Map(next.map((c) => [c.id, c]));
    if (!notify) return;
    if (
      before.length === after.length &&
      before.every((x, i) => x === after[i])
    )
      return;
    const event: PivotResultColumnsChange = {
      previous: Object.freeze(before),
      columns,
      added: Object.freeze(after.filter((id) => !before.includes(id))),
      removed: Object.freeze(before.filter((id) => !after.includes(id))),
    };
    for (const l of [...listeners]) {
      try {
        l(event);
      } catch (error) {
        console.error(error);
      }
    }
  };
  recompute(false);

  const off = api.subscribe(
    (s) => s.rows,
    () => recompute(true),
  );

  const controller: PivotColumns<TRow> = {
    getPivotColumns: () => fields,
    setPivotColumns(ids) {
      checkFields(ids, 'pivotColumns');
      fields = [...ids];
      recompute(true);
    },
    setColumnKeyComparator(next) {
      comparator = next ?? defaultComparator(blank);
      recompute(true);
    },
    getPivotResultColumns: () => columns,
    getPivotHeaderGroups() {
      const groups: PivotHeaderCell[][] = [];
      for (let level = 0; level < fields.length; level++) {
        const cells: PivotHeaderCell[] = [];
        let start = 0;
        while (start < columns.length) {
          const prefix = JSON.stringify(
            (columns[start] as PivotResultColumn).keyPath.slice(0, level + 1),
          );
          let end = start;
          while (
            end + 1 < columns.length &&
            JSON.stringify(
              (columns[end + 1] as PivotResultColumn).keyPath.slice(
                0,
                level + 1,
              ),
            ) === prefix
          )
            end++;
          cells.push({
            label: (columns[start] as PivotResultColumn).keyPath[level] ?? '',
            colSpan: end - start + 1,
            colIndex: start + 1,
          });
          start = end + 1;
        }
        groups.push(cells);
      }
      return {
        groups,
        leaf: columns.map((c, i) => ({
          label: c.header,
          colSpan: 1,
          colIndex: i + 1,
        })),
      };
    },
    getColumnValue(rows, columnId) {
      const col = byId.get(columnId);
      if (!col)
        throw new GridConfigError(
          'columnId',
          `unknown result column "${columnId}"`,
        );
      const want = JSON.stringify(col.keyPath);
      const matching = rows.filter((r) => JSON.stringify(keyOf(r)) === want);
      return aggregateGroup(matching, col.aggregate, (row) =>
        api.getCellValue(row, col.valueField),
      );
    },
    refresh: () => recompute(true),
    onPivotResultColumnsChange(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    dispose() {
      off();
      listeners.clear();
    },
  };
  api.onDispose(() => controller.dispose());
  return controller;
}
