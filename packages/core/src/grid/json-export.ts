import type { GridApi } from './create-grid.js';
import {
  resolveExportValue,
  type CsvExport,
  type GridExportOptions,
} from './csv-export.js';

export interface JsonDialect {
  readonly shape?: 'objects' | 'arrays';
  readonly includeSchema?: boolean;
  readonly keyField?: 'field' | 'header';
  readonly indent?: 0 | 2 | 4;
  readonly dateFormat?: 'iso' | 'epoch';
  readonly nested?: boolean;
}

export interface JsonExportOptions extends Omit<
  GridExportOptions,
  'format' | 'includeHeader'
> {
  readonly format: 'json';
  readonly json?: JsonDialect;
}

type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { readonly [key: string]: JsonValue };

function normalize(
  value: unknown,
  dialect: JsonDialect,
  warn: () => void,
  ancestors = new Set<object>(),
): JsonValue {
  if (typeof value === 'string' || typeof value === 'boolean') return value;
  if (typeof value === 'number') {
    if (Number.isFinite(value)) return value;
    warn();
    return null;
  }
  if (typeof value === 'bigint') return String(value);
  if (value instanceof Date) {
    if (!Number.isFinite(value.getTime())) return null;
    return dialect.dateFormat === 'epoch'
      ? value.getTime()
      : value.toISOString();
  }
  if (typeof value !== 'object' || value === null) return null;
  if (ancestors.has(value)) return '[Circular]';
  ancestors.add(value);
  try {
    if (Array.isArray(value))
      return Array.from(value, (entry) =>
        normalize(entry, dialect, warn, ancestors),
      );
    return Object.fromEntries(
      Object.entries(value).map(([key, entry]) => [
        key,
        normalize(entry, dialect, warn, ancestors),
      ]),
    );
  } finally {
    ancestors.delete(value);
  }
}

function makeRow(entries: readonly [string, JsonValue][], nested: boolean) {
  const root = Object.create(null) as Record<string, JsonValue>;
  const branches = new WeakSet<object>();
  branches.add(root);
  const put = (
    object: Record<string, JsonValue>,
    key: string,
    value: JsonValue,
  ) => {
    let name = key;
    for (let suffix = 2; Object.hasOwn(object, name); suffix++)
      name = `${key}_${suffix}`;
    object[name] = value;
  };
  for (const [key, value] of entries) {
    const parts = nested ? key.split('.') : [key];
    const leaf = parts.pop() ?? key;
    let target = root;
    let collision = false;
    for (const part of parts) {
      const existing = target[part];
      if (
        existing !== undefined &&
        (typeof existing !== 'object' ||
          existing === null ||
          !branches.has(existing))
      ) {
        collision = true;
        break;
      }
      if (existing === undefined) {
        const branch = Object.create(null) as Record<string, JsonValue>;
        branches.add(branch);
        target[part] = branch;
      }
      target = target[part] as Record<string, JsonValue>;
    }
    if (collision) put(root, key, value);
    else put(target, leaf, value);
  }
  return root;
}

/**
 * Maps grid rows to JSON rows exactly as `createJsonExport` does. Shared by
 * the JSON Lines writer and streaming exports (GRID-A20-F25), so buffered and
 * streamed output stay byte-identical.
 */
export function createJsonRowMapper<TRow extends object>(
  grid: Pick<GridApi<TRow>, 'getColumns' | 'getCellValue'>,
  options: Pick<JsonExportOptions, 'json' | 'valueMode'>,
  onError: (columnId: string, error: unknown) => void,
  onNonFinite: (columnId: string) => void,
) {
  const dialect = options.json ?? {};
  const columns = grid
    .getColumns()
    .filter(({ exportable }) => exportable !== false);
  const usedKeys = new Set<string>();
  const keys = columns.map((column) => {
    const base =
      dialect.keyField === 'header'
        ? (column.exportHeader ?? column.header ?? column.id)
        : (column.field ?? column.id);
    let key = base;
    for (let suffix = 2; usedKeys.has(key); suffix++) key = `${base}_${suffix}`;
    usedKeys.add(key);
    return key;
  });
  const types = columns.map(() => new Set<string>());
  const map = (row: TRow): JsonValue => {
    const entries = columns.map((column, index): [string, JsonValue] => {
      let data: JsonValue = null;
      try {
        const value = grid.getCellValue(row, column.id);
        const output = resolveExportValue(
          { row, column, value, format: 'json' },
          options.valueMode ?? 'raw',
        );
        data = normalize(output, dialect, () => onNonFinite(column.id));
        if (data !== null) {
          const type =
            output instanceof Date
              ? 'date'
              : Array.isArray(data)
                ? 'array'
                : typeof data;
          types[index]?.add(type);
        }
      } catch (error) {
        onError(column.id, error);
      }
      return [keys[index] ?? column.id, data];
    });
    return dialect.shape === 'arrays'
      ? entries.map(([, value]) => value)
      : makeRow(
          entries,
          dialect.nested === true && dialect.keyField !== 'header',
        );
  };
  return { columns, keys, types, map };
}

export function createJsonExport<TRow extends object>(
  grid: Pick<GridApi<TRow>, 'getColumns' | 'getVisibleRows' | 'getCellValue'>,
  options: JsonExportOptions,
  onError: (columnId: string, error: unknown) => void,
  onNonFinite: (columnId: string) => void,
  scopedRows?: readonly TRow[],
): CsvExport {
  const dialect = options.json ?? {};
  const { columns, keys, types, map } = createJsonRowMapper(
    grid,
    options,
    onError,
    onNonFinite,
  );
  const source = scopedRows ?? grid.getVisibleRows();
  const rows = source.map((row, rowIndex) => {
    options.signal?.throwIfAborted();
    options.progress?.(rowIndex + 1, source.length);
    return map(row);
  });
  const schema = columns.map((column, index) => {
    const type = types[index];
    return {
      id: column.id,
      header: column.exportHeader ?? column.header ?? column.id,
      key: keys[index],
      type: type?.size === 1 ? [...type][0] : type?.size ? 'mixed' : 'null',
    };
  });
  const filename = options.fileName?.trim() || 'export';
  return {
    fileName: /\.json$/iu.test(filename) ? filename : `${filename}.json`,
    text: JSON.stringify(
      dialect.includeSchema ? { schema, rows } : rows,
      null,
      dialect.indent ?? 2,
    ),
  };
}

export interface JsonLinesExportOptions
  extends Omit<JsonExportOptions, 'format'> {
  readonly format: 'jsonl';
}

/** One JSON value per line, each line ending in `\n` (JSON Lines / NDJSON). */
export function jsonLine(value: unknown): string {
  return `${JSON.stringify(value)}\n`;
}

/**
 * GRID-A20-F25: buffered JSON Lines export. Streaming exports write the same
 * bytes chunk by chunk.
 */
export function createJsonLinesExport<TRow extends object>(
  grid: Pick<GridApi<TRow>, 'getColumns' | 'getCellValue'>,
  rows: readonly TRow[],
  options: Pick<
    JsonLinesExportOptions,
    'json' | 'valueMode' | 'fileName' | 'signal' | 'progress'
  >,
  onError: (columnId: string, error: unknown) => void,
  onNonFinite: (columnId: string) => void,
): CsvExport {
  const { map } = createJsonRowMapper(grid, options, onError, onNonFinite);
  let text = '';
  rows.forEach((row, index) => {
    options.signal?.throwIfAborted();
    options.progress?.(index + 1, rows.length);
    text += jsonLine(map(row));
  });
  const filename = options.fileName?.trim() || 'export';
  return {
    fileName: /\.(?:jsonl|ndjson)$/iu.test(filename)
      ? filename
      : `${filename}.jsonl`,
    text,
  };
}
