import type { XlsxCellType } from './xlsx-export.js';
import type { GridExportValueContext } from './csv-export.js';
import type { GridCellRenderMode } from './trusted-cell-html.js';
import { isDevelopment } from '../listbox/dev.js';
import { GridConfigError, type ColumnDef } from './create-grid.js';
import { checkFieldPath, resolveFieldPath } from './field-path.js';

type Prev = [never, never, 1, 2, 3];
type Leaf =
  | string
  | number
  | boolean
  | bigint
  | symbol
  | Date
  | ((...args: never[]) => unknown)
  | readonly unknown[];

/** Keys of T and dot-notation nested paths of objects, up to depth 4. */
export type FieldPath<T, D extends 1 | 2 | 3 | 4 = 4> = [D] extends [never]
  ? never
  : T extends Leaf
    ? never
    : {
        [K in keyof T & (string | number)]:
          | `${K}`
          | (NonNullable<T[K]> extends Leaf
              ? never
              : `${K}.${FieldPath<NonNullable<T[K]>, Prev[D]>}`);
      }[keyof T & (string | number)];

export interface ValueGetterParams<TRow extends object> {
  readonly row: TRow;
}

/** A column definition generic over the row type. `field` is checked at compile time. */
export interface TypedColumnDef<TRow extends object, TValue = unknown> {
  /** Defaults to the field. Duplicates are suffixed with -2, -3 and so on. */
  readonly id?: string;
  /** A key or dot path of TRow. Escape a literal dot as `\\.`. */
  readonly field?: FieldPath<TRow> | `${string}\\${string}`;
  readonly header?: string;
  readonly exportable?: boolean;
  readonly exportHeader?: string;
  readonly renderMode?: GridCellRenderMode;
  readonly valueFormatter?: (value: unknown, row: TRow) => string;
  readonly exportType?: XlsxCellType;
  readonly allowFormula?: boolean;
  readonly exportValueGetter?: (
    context: GridExportValueContext<TRow>,
  ) => unknown;
  readonly exportFormatter?: (value: unknown) => string;
  readonly hidden?: boolean;
  readonly exportOrder?: number;
  readonly utility?: 'selection' | 'drag-handle' | 'actions';
  /** Required when `header` is an empty string. */
  readonly ariaLabel?: string;
  readonly width?: number;
  readonly minWidth?: number;
  readonly maxWidth?: number;
  readonly valueGetter?: (params: ValueGetterParams<TRow>) => TValue;
  /** Keeps the `valueGetter` result per row. See `valueCache`. */
  readonly cacheValue?: boolean;
}

export interface ResolvedColumnHeader {
  readonly id: string;
  readonly header: string;
  readonly ariaLabel?: string;
  /** Accessible name of the column header. */
  readonly label: string;
  readonly width?: number;
  readonly minWidth?: number;
  readonly maxWidth?: number;
}

export interface ResolveColumnsOptions {
  readonly development?: boolean;
  readonly onWarning?: (message: string) => void;
}

/** Splits a field on unescaped dots. `\\.` is a literal dot and `\\\\` a backslash. */
export function parseFieldPath(field: string): string[] {
  const segments: string[] = [];
  let current = '';
  for (let i = 0; i < field.length; i++) {
    const char = field[i];
    const next = field[i + 1] ?? '';
    if (char === '\\' && (next === '.' || next === '\\')) {
      current += next;
      i++;
    } else if (char === '.') {
      segments.push(current);
      current = '';
    } else current += char ?? '';
  }
  segments.push(current);
  return segments;
}

const positive = (value: unknown) =>
  typeof value === 'number' && Number.isFinite(value) && value > 0;

/**
 * Turns typed column definitions into grid columns and header descriptions.
 */
export function resolveColumnDefs<TRow extends object>(
  defs: readonly TypedColumnDef<TRow>[],
  options: ResolveColumnsOptions = {},
): { columns: ColumnDef<TRow>[]; headers: ResolvedColumnHeader[] } {
  const isArray: (value: unknown) => boolean = Array.isArray;
  if (!isArray(defs)) throw new GridConfigError('columns', 'expected an array');
  const development = options.development ?? isDevelopment();
  const warn = (message: string) => {
    if (development) (options.onWarning ?? console.warn)(message);
  };
  const used = new Set<string>();
  const columns: ColumnDef<TRow>[] = [];
  const headers: ResolvedColumnHeader[] = [];
  defs.forEach((def, index) => {
    const path = `columns[${index}]`;
    if (def.id !== undefined && (typeof def.id !== 'string' || !def.id.trim()))
      throw new GridConfigError(`${path}.id`, 'expected a non-empty string');
    const field: string | undefined = def.field;
    if (field !== undefined && (typeof field !== 'string' || !field))
      throw new GridConfigError(`${path}.field`, 'expected a non-empty string');
    if (def.valueGetter !== undefined && typeof def.valueGetter !== 'function')
      throw new GridConfigError(`${path}.valueGetter`, 'expected a function');
    for (const key of ['width', 'minWidth', 'maxWidth'] as const)
      if (def[key] !== undefined && !positive(def[key]))
        throw new GridConfigError(
          `${path}.${key}`,
          'expected a positive number',
        );
    if (
      def.minWidth !== undefined &&
      def.maxWidth !== undefined &&
      def.minWidth > def.maxWidth
    )
      throw new GridConfigError(`${path}.minWidth`, 'must not exceed maxWidth');
    const segments = field === undefined ? [] : parseFieldPath(field);
    for (const segment of segments) {
      const problem = checkFieldPath(segment, true);
      if (problem) throw new GridConfigError(`${path}.field`, problem);
    }
    const base = def.id ?? field ?? 'column';
    let id = base;
    for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
    used.add(id);
    if (id !== base)
      warn(`${path}.id: duplicate column id "${base}" renamed to "${id}"`);
    const getter = def.valueGetter;
    const read: ((row: TRow) => unknown) | undefined = getter
      ? (row) => getter({ row })
      : field !== undefined
        ? (row) =>
            segments.reduce<unknown>(
              (current, segment) => resolveFieldPath(current, segment, true),
              row,
            )
        : undefined;
    if (!read)
      warn(
        `${path}: column "${id}" has no field or valueGetter and renders empty cells`,
      );
    let width = def.width;
    if (width !== undefined) {
      if (def.minWidth !== undefined) width = Math.max(width, def.minWidth);
      if (def.maxWidth !== undefined) width = Math.min(width, def.maxWidth);
    }
    const header = def.header ?? id;
    if (header === '' && !def.ariaLabel)
      warn(`${path}: column "${id}" has an empty header and no ariaLabel`);
    columns.push({
      id,
      header,
      ...(def.exportable !== undefined && { exportable: def.exportable }),
      ...(def.exportHeader !== undefined && { exportHeader: def.exportHeader }),
      ...(def.renderMode && { renderMode: def.renderMode }),
      ...(def.valueFormatter && { valueFormatter: def.valueFormatter }),
      ...(def.exportType !== undefined && { exportType: def.exportType }),
      ...(def.allowFormula !== undefined && { allowFormula: def.allowFormula }),
      ...(def.exportValueGetter !== undefined && {
        exportValueGetter: def.exportValueGetter,
      }),
      ...(def.exportFormatter !== undefined && {
        exportFormatter: def.exportFormatter,
      }),
      ...(def.hidden !== undefined && { hidden: def.hidden }),
      ...(def.exportOrder !== undefined && { exportOrder: def.exportOrder }),
      ...(def.utility !== undefined && { utility: def.utility }),
      ...(read && { valueGetter: read }),
      // A field is cheap to read; only real getters are worth caching.
      ...(getter
        ? def.cacheValue !== undefined && { cacheValue: def.cacheValue }
        : { cacheValue: false }),
      ...(width !== undefined && { width }),
    });
    headers.push({
      id,
      header,
      ...(def.ariaLabel !== undefined && { ariaLabel: def.ariaLabel }),
      label: header || def.ariaLabel || id,
      ...(width !== undefined && { width }),
      ...(def.minWidth !== undefined && { minWidth: def.minWidth }),
      ...(def.maxWidth !== undefined && { maxWidth: def.maxWidth }),
    });
  });
  return { columns, headers };
}
