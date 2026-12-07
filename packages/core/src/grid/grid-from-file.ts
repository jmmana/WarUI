import { createGrid, type ColumnDef, type GridApi } from './create-grid.js';
import { parseImportTable } from './import-parsers.js';
import type { ImportCell } from './import-table.js';
import {
  applyInferredTypes,
  validateImportedRows,
  type ImportRow,
  type ValidatedImportColumn,
} from './import-validation.js';
import {
  inferColumnTypes,
  type InferredColumnType,
  type InferTypesOptions,
  type TypeInference,
} from './type-inference.js';

/**
 * GRID-A20-F49: a user-chosen CSV, JSON, NDJSON or Excel file becomes a new
 * grid. The header row names the columns (or they are called Column 1, 2...),
 * types come from F41 inference and the result lists the generated column
 * definitions so a quick exploration can be saved as a configured grid.
 */
export interface GridFromFileOptions {
  /** First row holds the column names. Default true. */
  readonly headerRow?: boolean;
  /** Infer number, date and boolean columns. Default true. */
  readonly inferTypes?: boolean | InferTypesOptions;
  /** Excel sheet name or zero-based index. */
  readonly sheet?: string | number;
  /** Rows kept after the header; the rest is dropped and `truncated` is true. */
  readonly maxRows?: number;
  readonly delimiter?: string;
  /** Rows already shown by the grid that will be replaced; with `confirmReplace`. */
  readonly existingRowCount?: number;
  /** Asked when `existingRowCount` > 0; return false to keep the current data. */
  readonly confirmReplace?: (info: {
    readonly fileName: string;
    readonly existingRowCount: number;
  }) => boolean | Promise<boolean>;
  /** Called with the result (also for failures and declined replacements). */
  readonly gridCreated?: (event: GridCreatedEvent) => void;
}

/** A column definition that can be saved as JSON and turned into a `ColumnDef`. */
export interface GeneratedColumnDef {
  readonly id: string;
  readonly field: string;
  readonly header: string;
  readonly type: InferredColumnType;
  /** Date pattern, number pattern or boolean pair found by inference. */
  readonly format?: string;
  readonly width: number;
}

export interface GridCreatedEvent {
  readonly fileName: string;
  readonly status: 'created' | 'failed' | 'declined';
  readonly rowCount: number;
  readonly columnCount: number;
  readonly error?: string;
  /** Screen-reader text, for example "Loaded 1,240 rows and 12 columns". */
  readonly message: string;
}

export interface GridFromFileResult extends GridCreatedEvent {
  /** Always a grid: empty when the file failed or the replacement was declined. */
  readonly grid: GridApi<Record<string, unknown>>;
  readonly rows: readonly Record<string, unknown>[];
  readonly truncated: boolean;
  readonly inference?: TypeInference;
  getColumnDefs(): readonly GeneratedColumnDef[];
}

export interface FileLike {
  readonly name: string;
  readonly type?: string;
  arrayBuffer(): Promise<ArrayBuffer>;
}

const numberFormat = new Intl.NumberFormat();
const text = (value: unknown): string =>
  typeof value === 'string' ? value : value == null ? '' : JSON.stringify(value);

function uniqueHeaders(
  headers: readonly string[],
  width: number,
): string[] {
  const seen = new Set<string>();
  return Array.from({ length: width }, (_, index) => {
    const base = headers[index]?.trim() || `Column ${index + 1}`;
    let name = base;
    for (let n = 2; seen.has(name.toLowerCase()); n++) name = `${base} (${n})`;
    seen.add(name.toLowerCase());
    return name;
  });
}

function toColumn(def: GeneratedColumnDef): ColumnDef<Record<string, unknown>> {
  return {
    id: def.id,
    field: def.field,
    header: def.header,
    width: def.width,
    sortable: true,
    ...(def.type === 'date' && {
      valueFormatter: (value: unknown) =>
        value instanceof Date && !Number.isNaN(value.getTime())
          ? value.toISOString().replace(/T00:00:00\.000Z$/u, '').replace('T', ' ').replace(/\.000Z$/u, 'Z')
          : text(value),
    }),
    ...(def.type === 'number' && {
      exportType: 'number' as const,
      valueFormatter: (value: unknown) =>
        typeof value === 'number' ? numberFormat.format(value) : text(value),
    }),
    ...(def.type === 'boolean' && {
      valueFormatter: (value: unknown) =>
        typeof value === 'boolean' ? (value ? 'Yes' : 'No') : text(value),
    }),
  };
}

/** Turns saved definitions back into column definitions. */
export function columnsFromDefs(
  defs: readonly GeneratedColumnDef[],
): ColumnDef<Record<string, unknown>>[] {
  return defs.map(toColumn);
}

export async function createGridFromFile(
  file: FileLike,
  options: GridFromFileOptions = {},
): Promise<GridFromFileResult> {
  const finish = (
    partial: Omit<GridCreatedEvent, 'fileName' | 'message'> & { message?: string },
    rows: readonly Record<string, unknown>[],
    defs: readonly GeneratedColumnDef[],
    extra: { truncated?: boolean; inference?: TypeInference } = {},
  ): GridFromFileResult => {
    const message =
      partial.message ??
      `Loaded ${rows.length.toLocaleString('en-US')} rows and ${defs.length.toLocaleString('en-US')} columns`;
    const grid = createGrid<Record<string, unknown>>({
      rows,
      columns: columnsFromDefs(defs),
      accessibleName: file.name,
    });
    const event: GridCreatedEvent = { ...partial, fileName: file.name, message };
    const result: GridFromFileResult = {
      ...event,
      grid,
      rows,
      truncated: extra.truncated ?? false,
      ...(extra.inference && { inference: extra.inference }),
      getColumnDefs: () => defs,
    };
    options.gridCreated?.(event);
    return result;
  };
  const failed = (error: string) =>
    finish(
      { status: 'failed', rowCount: 0, columnCount: 0, error, message: `Could not open ${file.name}: ${error}` },
      [],
      [],
    );

  if (
    options.existingRowCount &&
    options.confirmReplace &&
    !(await options.confirmReplace({
      fileName: file.name,
      existingRowCount: options.existingRowCount,
    }))
  )
    return finish(
      { status: 'declined', rowCount: 0, columnCount: 0, message: `Kept the current data; ${file.name} was not loaded` },
      [],
      [],
    );

  try {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const withHeader = options.headerRow !== false;
    const parsed = await parseImportTable({
      file: bytes,
      fileName: file.name,
      ...(file.type && { mimeType: file.type }),
      hasHeader: withHeader,
      ...(options.sheet !== undefined && { sheet: options.sheet }),
      ...(options.delimiter !== undefined && { delimiter: options.delimiter }),
    } as Parameters<typeof parseImportTable>[0]);
    const limit =
      options.maxRows !== undefined && Number.isFinite(options.maxRows)
        ? Math.max(0, Math.floor(options.maxRows))
        : Infinity;
    const truncated = parsed.rows.length > limit;
    const sourceRows = truncated ? parsed.rows.slice(0, limit) : parsed.rows;
    const width = Math.max(
      withHeader ? parsed.headers.length : 0,
      ...sourceRows.map((row) => row.length),
      0,
    );
    if (width === 0) return failed('The file has no columns.');
    const headers = uniqueHeaders(withHeader ? parsed.headers : [], width);
    const rows2d: ImportCell[][] = sourceRows.map((row) =>
      Array.from({ length: width }, (_, i) => row[i] ?? null),
    );
    const table = {
      headers,
      rows: rows2d,
      sourceLines: parsed.sourceLines.slice(0, rows2d.length),
    };
    const ids = headers.map((_, i) => `c${i + 1}`);
    let columns: ValidatedImportColumn[] = ids.map((id) => ({ id, field: id }));
    let inference: TypeInference | undefined;
    if (options.inferTypes !== false) {
      const config = options.inferTypes === true || options.inferTypes === undefined ? {} : options.inferTypes;
      inference = inferColumnTypes(table, config);
      columns = applyInferredTypes(columns, inference, ids);
    }
    const { rows: typed } = await validateImportedRows(
      columns,
      { rows: rows2d, mapping: ids, sourceLines: table.sourceLines },
      { onInvalid: 'importWithErrors' },
    );
    const rows = typed.map((row: ImportRow) =>
      Object.fromEntries(Object.entries(row).map(([k, v]) => [k, v ?? null])),
    );
    const defs = ids.map((id, i): GeneratedColumnDef => {
      const column = inference?.columns[i];
      const type = column?.type ?? 'string';
      const format = type === 'number' ? undefined : column?.format;
      return {
        id,
        field: id,
        header: headers[i] ?? id,
        type,
        ...(format && { format }),
        width: type === 'string' ? 180 : 130,
      };
    });
    return finish(
      { status: 'created', rowCount: rows.length, columnCount: defs.length },
      rows,
      defs,
      { truncated, ...(inference && { inference }) },
    );
  } catch (error) {
    return failed(error instanceof Error ? error.message : 'The file could not be parsed.');
  }
}
