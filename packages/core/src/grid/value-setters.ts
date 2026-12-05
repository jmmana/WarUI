import { GridConfigError, type GridApi } from './create-grid.js';
import type { ComputedColumns } from './computed-columns.js';
import type { RowNode } from './identity.js';

/** Where a change came from. */
export type CellChangeSource = 'api' | 'edit' | 'transaction';

export interface ValueParserParams<TRow extends object> {
  readonly oldValue: unknown;
  readonly newValue: unknown;
  readonly data: TRow;
  readonly colId: string;
}

export interface ValueSetterParams<TRow extends object> {
  readonly oldValue: unknown;
  /** The parsed value. */
  readonly newValue: unknown;
  /** A writable draft copy of the row. Mutate it; it replaces the row when the setter returns true. */
  readonly data: TRow;
  readonly node: RowNode<TRow>;
  readonly colId: string;
}

export interface ValueSetterColumn<TRow extends object> {
  readonly id: string;
  /** Path written by the default setter. Nested paths such as `address.city` are supported. */
  readonly field?: string;
  readonly valueParser?: (params: ValueParserParams<TRow>) => unknown;
  /** Returns whether a change occurred. A non-boolean return counts as true. */
  readonly valueSetter?: (params: ValueSetterParams<TRow>) => boolean | void;
}

export interface CellValueChangedEvent {
  readonly rowId: string;
  readonly colId: string;
  readonly oldValue: unknown;
  readonly newValue: unknown;
  readonly source: CellChangeSource;
  /** Dependent computed columns refreshed by this change, in order. */
  readonly refreshedColumnIds: readonly string[];
}

export type SetValueRejection =
  | 'unknown-row'
  | 'unknown-column'
  | 'invalid-value'
  | 'setter-rejected'
  | 'setter-error';

export interface SetValueResult {
  readonly status: 'changed' | 'unchanged' | 'rejected';
  readonly reason?: SetValueRejection;
  readonly refreshedColumnIds: readonly string[];
}

export interface ValueSettersOptions<TRow extends object> {
  readonly columns: readonly ValueSetterColumn<TRow>[];
  readonly computed?: ComputedColumns<TRow>;
  readonly onCellValueChanged?: (event: CellValueChangedEvent) => void;
  /** Called for a rejected edit with a human-readable reason. Route it to a polite live region. */
  readonly onRejected?: (event: {
    readonly rowId: string;
    readonly colId: string;
    readonly reason: SetValueRejection;
    readonly message: string;
  }) => void;
  readonly onWarning?: (message: string) => void;
}

export interface ValueSetters {
  /** Runs parser, setter, refresh and event. Used by editing, api.setDataValue and row nodes. */
  setDataValue(
    rowId: string,
    colId: string,
    value: unknown,
    source?: CellChangeSource,
  ): SetValueResult;
}

const forbidden = new Set(['__proto__', 'constructor', 'prototype']);

/** Reads a dotted path. */
export function readPath(row: object, path: string): unknown {
  let cur: unknown = row;
  for (const key of path.split('.')) {
    if (cur === null || typeof cur !== 'object') return undefined;
    cur = (cur as Record<string, unknown>)[key];
  }
  return cur;
}

/** Copies the objects along `path` (copy on write) and sets the leaf. Frozen inputs are never mutated. */
export function writePath<T extends object>(
  row: T,
  path: string,
  value: unknown,
): T {
  const keys = path.split('.');
  if (keys.some((k) => forbidden.has(k)))
    throw new GridConfigError('field', `unsafe path "${path}"`);
  const root = { ...row } as Record<string, unknown>;
  let cur = root;
  keys.slice(0, -1).forEach((key) => {
    const next = cur[key];
    const copy: Record<string, unknown> | unknown[] =
      next !== null && typeof next === 'object'
        ? Array.isArray(next)
          ? [...(next as unknown[])]
          : { ...(next as Record<string, unknown>) }
        : {};
    cur[key] = copy;
    cur = copy as Record<string, unknown>;
  });
  cur[keys[keys.length - 1] as string] = value;
  return root as T;
}

/** The value setter and parser pipeline shared by cell editing, setDataValue and row nodes. */
export function createValueSetters<TRow extends object>(
  api: GridApi<TRow>,
  options: ValueSettersOptions<TRow>,
): ValueSetters {
  const cols = new Map<string, ValueSetterColumn<TRow>>();
  options.columns.forEach((c, i) => {
    if (!c || typeof c.id !== 'string')
      throw new GridConfigError(`columns[${i}].id`, 'expected a column id');
    cols.set(c.id, c);
  });
  const warn = (m: string) =>
    options.onWarning ? options.onWarning(m) : console.warn(m);
  const reject = (
    rowId: string,
    colId: string,
    reason: SetValueRejection,
    message: string,
  ): SetValueResult => {
    options.onRejected?.({ rowId, colId, reason, message });
    return { status: 'rejected', reason, refreshedColumnIds: [] };
  };
  return {
    setDataValue(rowId, colId, value, source = 'api') {
      const node = api.getRowNode(rowId);
      if (!node)
        return reject(rowId, colId, 'unknown-row', `Unknown row ${rowId}`);
      const col = cols.get(colId);
      if (!col)
        return reject(
          rowId,
          colId,
          'unknown-column',
          `Unknown column ${colId}`,
        );
      const oldValue = col.field
        ? readPath(node.data, col.field)
        : api.getCellValue(node.data, colId);
      let parsed = value;
      try {
        if (col.valueParser)
          parsed = col.valueParser({
            oldValue,
            newValue: value,
            data: node.data,
            colId,
          });
      } catch (error) {
        warn(`valueParser for "${colId}" threw: ${String(error)}`);
        return reject(
          rowId,
          colId,
          'invalid-value',
          `Invalid value for ${colId}`,
        );
      }
      if (typeof parsed === 'number' && Number.isNaN(parsed))
        return reject(
          rowId,
          colId,
          'invalid-value',
          `Invalid value for ${colId}: not a number`,
        );
      let next: TRow;
      try {
        if (col.valueSetter) {
          const draft: TRow = structuredCloneSafe(node.data);
          const ret = col.valueSetter({
            oldValue,
            newValue: parsed,
            data: draft,
            node,
            colId,
          });
          if (ret === false)
            return reject(
              rowId,
              colId,
              'setter-rejected',
              `Change to ${colId} was rejected`,
            );
          next = draft;
        } else {
          if (!col.field)
            return reject(
              rowId,
              colId,
              'unknown-column',
              `Column ${colId} has no field or setter`,
            );
          if (Object.is(oldValue, parsed))
            return { status: 'unchanged', refreshedColumnIds: [] };
          next = writePath(node.data, col.field, parsed);
        }
      } catch (error) {
        warn(`Could not write "${colId}" on row ${rowId}: ${String(error)}`);
        return reject(
          rowId,
          colId,
          'setter-error',
          `Could not change ${colId}`,
        );
      }
      const rows = api.getState().rows.slice();
      rows[node.index] = next;
      api.setRows(rows);
      api.flush();
      const refreshed = options.computed?.getDependents([colId]) ?? [];
      const after = col.field ? readPath(next, col.field) : parsed;
      options.onCellValueChanged?.({
        rowId,
        colId,
        oldValue,
        newValue: after,
        source,
        refreshedColumnIds: refreshed,
      });
      return { status: 'changed', refreshedColumnIds: refreshed };
    },
  };
}

/** Deep copy that keeps prototypes of plain objects; frozen sources become writable. */
function structuredCloneSafe<T>(value: T): T {
  if (value === null || typeof value !== 'object') return value;
  if (value instanceof Date) return new Date(value.getTime()) as T;
  if (Array.isArray(value)) return value.map(structuredCloneSafe) as T;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(value as Record<string, unknown>))
    if (!forbidden.has(k)) out[k] = structuredCloneSafe(v);
  return out as T;
}
