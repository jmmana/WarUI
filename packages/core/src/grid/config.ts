import { createGrid, GridConfigError, type GridApi } from './create-grid.js';
import type { ColumnDef } from './create-grid.js';

/** Version of the framework-neutral grid configuration schema. */
export const configSchemaVersion = 1;

/** Option paths that hold functions and therefore cannot be serialized. */
export const gridConfigFunctionKeys = [
  'getRowId',
  'columns[].valueGetter',
  'columns[].comparator',
] as const;

export interface GridConfigColumn<TRow extends object> {
  readonly id: string;
  readonly field?: Extract<keyof TRow, string>;
  readonly headerName?: string;
  readonly width?: number;
  /** Function-valued: not serializable. */
  readonly valueGetter?: (row: TRow) => unknown;
  /** Function-valued: not serializable. */
  readonly comparator?: (left: unknown, right: unknown) => number;
}

export interface GridConfig<TRow extends object> {
  readonly schemaVersion?: number;
  readonly columns: readonly GridConfigColumn<TRow>[];
  readonly rowData: readonly TRow[];
  /** Function-valued: not serializable. */
  readonly getRowId?: (row: TRow, index: number) => string | number;
  readonly defaultColDef?: { readonly width?: number };
}

export type ConfigIssueCode =
  | 'config.not-object'
  | 'config.schema-version'
  | 'config.columns'
  | 'config.rowData'
  | 'config.row'
  | 'config.get-row-id'
  | 'config.default-col-def'
  | 'config.unknown-key'
  | 'column.invalid'
  | 'column.id'
  | 'column.duplicate'
  | 'column.field'
  | 'column.width'
  | 'column.function-type'
  | 'column.unknown-key';

export interface ConfigIssue {
  readonly code: ConfigIssueCode;
  readonly path: string;
  readonly message: string;
}

export interface ConfigValidation {
  readonly valid: boolean;
  readonly errors: readonly ConfigIssue[];
  readonly warnings: readonly ConfigIssue[];
  /** Paths of function-valued options present in the config. */
  readonly functionKeys: readonly string[];
}

const topKeys = new Set([
  'schemaVersion',
  'columns',
  'rowData',
  'getRowId',
  'defaultColDef',
]);
const columnKeys = new Set([
  'id',
  'field',
  'headerName',
  'width',
  'valueGetter',
  'comparator',
]);

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const isWidth = (value: unknown) =>
  typeof value === 'number' && Number.isFinite(value) && value > 0;

/** Validates an untrusted configuration. Results do not depend on the adapter. */
export function validateConfig(config: unknown): ConfigValidation {
  const errors: ConfigIssue[] = [];
  const warnings: ConfigIssue[] = [];
  const functionKeys: string[] = [];
  const error = (code: ConfigIssueCode, path: string, message: string) =>
    errors.push({ code, path, message });
  const warn = (code: ConfigIssueCode, path: string, message: string) =>
    warnings.push({ code, path, message });
  const done = (): ConfigValidation => ({
    valid: errors.length === 0,
    errors,
    warnings,
    functionKeys,
  });
  if (!isRecord(config)) {
    error('config.not-object', 'config', 'expected an object');
    return done();
  }
  for (const key of Object.keys(config))
    if (!topKeys.has(key))
      warn('config.unknown-key', key, `unknown key "${key}" is ignored`);
  if (
    config.schemaVersion !== undefined &&
    config.schemaVersion !== configSchemaVersion
  )
    error(
      'config.schema-version',
      'schemaVersion',
      `unsupported schema version, expected ${configSchemaVersion}`,
    );
  if (!Array.isArray(config.columns))
    error('config.columns', 'columns', 'expected an array');
  else {
    const seen = new Set<string>();
    (config.columns as unknown[]).forEach((column, index) => {
      const path = `columns[${index}]`;
      if (!isRecord(column)) {
        error('column.invalid', path, 'expected an object');
        return;
      }
      for (const key of Object.keys(column))
        if (!columnKeys.has(key))
          warn(
            'column.unknown-key',
            `${path}.${key}`,
            `unknown key "${key}" is ignored`,
          );
      const id = column.id;
      if (typeof id !== 'string' || !id.trim())
        error('column.id', `${path}.id`, 'expected a non-empty string');
      else if (seen.has(id))
        error('column.duplicate', `${path}.id`, `duplicate column id "${id}"`);
      else seen.add(id);
      if (
        column.field !== undefined &&
        (typeof column.field !== 'string' || !column.field.trim())
      )
        error('column.field', `${path}.field`, 'expected a non-empty string');
      if (column.width !== undefined && !isWidth(column.width))
        error('column.width', `${path}.width`, 'expected a positive number');
      for (const key of ['valueGetter', 'comparator'] as const) {
        const value = column[key];
        if (value === undefined) continue;
        if (typeof value === 'function') functionKeys.push(`${path}.${key}`);
        else
          error(
            'column.function-type',
            `${path}.${key}`,
            'expected a function',
          );
      }
    });
  }
  if (!Array.isArray(config.rowData))
    error('config.rowData', 'rowData', 'expected an array');
  else
    (config.rowData as unknown[]).forEach((row, index) => {
      if (!isRecord(row))
        error('config.row', `rowData[${index}]`, 'expected an object');
    });
  if (config.getRowId !== undefined) {
    if (typeof config.getRowId === 'function') functionKeys.push('getRowId');
    else error('config.get-row-id', 'getRowId', 'expected a function');
  }
  const defaults = config.defaultColDef;
  if (defaults !== undefined) {
    if (!isRecord(defaults))
      error('config.default-col-def', 'defaultColDef', 'expected an object');
    else if (defaults.width !== undefined && !isWidth(defaults.width))
      error(
        'column.width',
        'defaultColDef.width',
        'expected a positive number',
      );
  }
  return done();
}

/** Validates the config at mount, then creates a grid from it. */
export function createGridFromConfig<TRow extends object>(
  config: GridConfig<TRow>,
): GridApi<TRow> {
  const result = validateConfig(config);
  const first = result.errors[0];
  if (first)
    throw new GridConfigError(first.path, `${first.code}: ${first.message}`);
  const defaultWidth = config.defaultColDef?.width;
  const columns: ColumnDef<TRow>[] = config.columns.map((column) => {
    const width = column.width ?? defaultWidth;
    return {
      id: column.id,
      ...(column.field !== undefined && { field: column.field }),
      ...(column.valueGetter && { valueGetter: column.valueGetter }),
      ...(width !== undefined && { width }),
    };
  });
  return createGrid<TRow>({
    rows: config.rowData,
    columns,
    batching: 'sync',
    ...(config.getRowId && { getRowId: config.getRowId }),
  });
}
