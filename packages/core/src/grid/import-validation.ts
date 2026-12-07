import {
  importCsv,
  importTable,
  type CsvImportColumn,
  type CsvImportOptions,
} from './csv-import.js';
import {
  parseImportTable,
  type ImportSourceOptions,
} from './import-parsers.js';
import type { ImportCell } from './import-table.js';
import {
  inferColumnTypes,
  inferredColumnSettings,
  numberSeparators,
  parseBooleanWord,
  parseDateWithFormat,
  parseNumberWithSeparators,
  type InferredColumn,
  type InferredTypeOverride,
  type InferTypesOptions,
  type TypeInference,
} from './type-inference.js';

export type ImportValue = string | number | boolean | Date | undefined;
export type ImportRow = Readonly<Record<string, ImportValue | null>>;
export type InvalidImportPolicy = 'reject' | 'skip' | 'importWithErrors';

export interface ValidatedImportColumn extends CsvImportColumn {
  readonly importType?: 'string' | 'number' | 'boolean' | 'date';
  /** Date pattern such as `DD/MM/YYYY`; without it dates must be ISO 8601. */
  readonly dateFormat?: string;
  /** Decimal separator of numbers (`,` for `1.234,56`). Derived from `locale` when omitted. */
  readonly decimalSeparator?: string;
  readonly groupingSeparator?: string;
  /** Boolean pair such as `yes/no` or `oui/non`: enables boolean words in non-strict mode. */
  readonly booleanFormat?: string;
  /** Locale whose separators parse numbers, for example `de-DE`. */
  readonly locale?: string;
  readonly required?: boolean;
  readonly unique?: boolean;
  readonly min?: number;
  readonly max?: number;
  readonly validate?: (
    value: ImportValue,
    row: ImportRow,
  ) => string | undefined | Promise<string | undefined>;
}
export interface ImportIssue {
  readonly line: number;
  readonly column: string;
  readonly message: string;
}
export interface ImportReport {
  readonly validCount: number;
  readonly invalidCount: number;
  readonly errors: readonly ImportIssue[];
}
export interface ImportValidationCommon {
  readonly onInvalid?: InvalidImportPolicy;
  readonly strict?: boolean;
  readonly existingRows?: readonly ImportRow[];
  readonly concurrency?: number;
  readonly importValidated?: (report: ImportReport) => void;
  /**
   * GRID-A20-F41: columns without an `importType` use the inferred type.
   * `overrides` (by column id) are the user's changes to the proposal and win
   * over it and over an explicit `importType`.
   */
  readonly inferTypes?:
    | boolean
    | (InferTypesOptions & {
        readonly overrides?: Readonly<Record<string, InferredTypeOverride>>;
        readonly typesInferred?: (inference: TypeInference) => void;
      });
}
/** CSV, JSON (`format: 'json'`) or any registered parser (`format: id`, or detected). */
export type ImportValidationOptions = ImportValidationCommon &
  (
    | CsvImportOptions
    | (ImportSourceOptions & {
        readonly autoMap?: boolean;
        readonly mapping?: Readonly<Record<number, string | null>>;
      })
  );

function coerceTyped(
  raw: number | boolean | Date,
  type: ValidatedImportColumn['importType'],
  strict: boolean,
): ImportValue {
  if (!type) return raw;
  if (type === 'string') {
    if (raw instanceof Date)
      return Number.isFinite(raw.getTime()) ? raw.toISOString() : undefined;
    return String(raw);
  }
  if (type === 'number')
    return typeof raw === 'number' && Number.isFinite(raw) ? raw : undefined;
  if (type === 'boolean') {
    if (typeof raw === 'boolean') return raw;
    if (!strict && raw === 1) return true;
    if (!strict && raw === 0) return false;
    return undefined;
  }
  if (raw instanceof Date)
    return Number.isFinite(raw.getTime()) ? raw : undefined;
  if (typeof raw === 'number') {
    const date = new Date(raw);
    return Number.isFinite(date.getTime()) ? date : undefined;
  }
  return undefined;
}

function coerce(
  raw: ImportCell,
  column: ValidatedImportColumn,
  strict: boolean,
): ImportValue | null {
  if (raw === null) return null;
  if (typeof raw !== 'string')
    return coerceTyped(raw, column.importType, strict);
  return coerceText(raw, column, strict);
}

function coerceText(
  raw: string,
  column: ValidatedImportColumn,
  strict: boolean,
): ImportValue {
  const type = column.importType;
  if (!type || type === 'string') return raw;
  const value = strict ? raw : raw.trim();
  if (type === 'number' && (column.decimalSeparator || column.locale)) {
    const fallback = numberSeparators(column.locale ?? 'en-US');
    return parseNumberWithSeparators(
      value,
      column.decimalSeparator ?? fallback.decimal,
      column.groupingSeparator ?? fallback.group,
    );
  }
  if (type === 'date' && column.dateFormat)
    return parseDateWithFormat(value, column.dateFormat);
  if (
    type === 'number' &&
    /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/iu.test(value)
  ) {
    const number = Number(value);
    if (Number.isFinite(number)) return number;
  }
  if (type === 'boolean') {
    const text = strict ? value : value.toLowerCase();
    if (text === 'true' || (!strict && text === '1')) return true;
    if (text === 'false' || (!strict && text === '0')) return false;
    if (!strict) {
      const word = parseBooleanWord(text);
      if (word !== undefined && column.booleanFormat) return word;
    }
  }
  if (type === 'date' && /^\d{4}-\d{2}-\d{2}(?:T.*)?$/u.test(value)) {
    const date = new Date(value);
    const day = new Date(value.slice(0, 10));
    if (
      Number.isFinite(date.getTime()) &&
      Number.isFinite(day.getTime()) &&
      day.toISOString().slice(0, 10) === value.slice(0, 10)
    )
      return date;
  }
  return undefined;
}

function uniquenessKey(
  value: ImportValue | null,
): string | number | boolean | undefined {
  if (value === null) return undefined;
  return value instanceof Date ? value.getTime() : value;
}

/** Values seen so far per `unique` column; share one across batches of a streaming import. */
export type ImportUniqueState = Map<
  string,
  Set<string | number | boolean | undefined>
>;

export function createImportUniqueState(
  columns: readonly ValidatedImportColumn[],
  existingRows?: readonly ImportRow[],
): ImportUniqueState {
  return new Map(
    columns
      .filter(({ unique }) => unique)
      .map((column) => {
        const field = column.field ?? column.id;
        return [
          column.id,
          new Set(existingRows?.map((row) => uniquenessKey(row[field]))),
        ] as const;
      }),
  );
}

/** Mapped source rows, as produced by `importTable` or `importCsv`. */
export interface MappedImportRows {
  readonly rows: readonly (readonly ImportCell[])[];
  readonly mapping: readonly (string | null)[];
  readonly sourceLines: readonly number[];
}

/**
 * Coerces and validates mapped rows. Returns the typed rows and the issues of
 * each row. Shared by `validateImport` and batch-wise streaming imports
 * (GRID-A20-F25), which pass one `unique` state for the whole file.
 */
export async function validateImportedRows(
  columns: readonly ValidatedImportColumn[],
  imported: MappedImportRows,
  options: ImportValidationCommon,
  unique: ImportUniqueState = createImportUniqueState(
    columns,
    options.existingRows,
  ),
): Promise<{ rows: ImportRow[]; issues: ImportIssue[][] }> {
  const sourcePositions = new Map(
    imported.mapping.flatMap((id, index) =>
      id === null ? [] : [[id, index] as const],
    ),
  );
  const rows: ImportRow[] = [];
  const issues: ImportIssue[][] = imported.rows.map(() => []);
  const report = (index: number, column: string, message: string) => {
    issues[index]?.push({
      line: imported.sourceLines[index] ?? index + 1,
      column,
      message,
    });
  };

  imported.rows.forEach((source, index) => {
    const entries = columns.flatMap(
      (column): [string, ImportValue | null][] => {
        const sourcePosition = sourcePositions.get(column.id);
        const raw =
          sourcePosition === undefined ? undefined : source[sourcePosition];
        if (
          column.required &&
          (raw === undefined ||
            raw === null ||
            (typeof raw === 'string' && raw.trim() === ''))
        ) {
          report(index, column.id, 'Value is required.');
        }
        if (raw === undefined) return [];
        const value = coerce(raw, column, options.strict === true);
        if (value === undefined) {
          report(
            index,
            column.id,
            `Expected ${column.importType ?? 'a valid value'}.`,
          );
        } else if (
          typeof value === 'number' &&
          ((column.min !== undefined && value < column.min) ||
            (column.max !== undefined && value > column.max))
        ) {
          report(index, column.id, 'Value is outside the allowed range.');
        }
        const used = unique.get(column.id);
        const key = uniquenessKey(value);
        if (used && key !== undefined) {
          if (used.has(key)) report(index, column.id, 'Value must be unique.');
          used.add(key);
        }
        return [[column.field ?? column.id, value ?? raw]];
      },
    );
    rows.push(Object.fromEntries(entries));
  });

  let next = 0;
  const requested = options.concurrency ?? 4;
  const workers = Number.isFinite(requested)
    ? Math.max(1, Math.min(16, Math.floor(requested)))
    : 4;
  await Promise.all(
    Array.from({ length: Math.min(rows.length, workers) }, async () => {
      while (next < rows.length) {
        const index = next++;
        const row = rows[index];
        if (!row) continue;
        for (const column of columns) {
          if (!column.validate) continue;
          try {
            const message = await column.validate(
              row[column.field ?? column.id] ?? undefined,
              row,
            );
            if (message) report(index, column.id, message);
          } catch (error) {
            report(
              index,
              column.id,
              error instanceof Error ? error.message : 'Validation failed.',
            );
          }
        }
      }
    }),
  );
  return { rows, issues };
}

/** Applies inferred (or overridden) settings to columns that have no explicit type. */
export function applyInferredTypes(
  columns: readonly ValidatedImportColumn[],
  inference: TypeInference,
  mapping: readonly (string | null)[],
  overrides: Readonly<Record<string, InferredTypeOverride>> = {},
): ValidatedImportColumn[] {
  const proposals = new Map<string, InferredColumn>();
  mapping.forEach((id, index) => {
    const proposal = inference.columns[index];
    if (id !== null && proposal) proposals.set(id, proposal);
  });
  return columns.map((column) => {
    const override = overrides[column.id];
    if (column.importType && !override) return column;
    const settings = inferredColumnSettings(proposals.get(column.id), override);
    if (!settings) return column;
    const proposal = proposals.get(column.id);
    const type = settings.importType;
    const booleanFormat =
      type === 'boolean'
        ? ((proposal?.type === 'boolean' ? proposal.format : undefined) ??
          'true/false')
        : undefined;
    return {
      ...column,
      ...settings,
      ...(booleanFormat && { booleanFormat }),
    };
  });
}

export async function validateImport(
  inputColumns: readonly ValidatedImportColumn[],
  options: ImportValidationOptions,
) {
  let columns = inputColumns;
  let imported;
  if (options.format === 'csv' && options.file !== undefined)
    imported = importCsv(columns, options as CsvImportOptions);
  else {
    const table = await parseImportTable(options as ImportSourceOptions);
    imported = {
      ...table,
      ...importTable(columns, table, options, options.format ?? 'Import'),
    };
  }
  let inference: TypeInference | undefined;
  if (options.inferTypes) {
    const config = options.inferTypes === true ? {} : options.inferTypes;
    inference = inferColumnTypes(
      { headers: imported.headers, rows: imported.rows, sourceLines: [] },
      config,
    );
    columns = applyInferredTypes(
      inputColumns,
      inference,
      imported.mapping,
      config.overrides,
    );
    config.typesInferred?.(inference);
  }
  const { rows, issues } = await validateImportedRows(
    columns,
    imported,
    options,
  );
  const valid = rows.filter((_, index) => issues[index]?.length === 0);
  const importReport: ImportReport = {
    validCount: valid.length,
    invalidCount: rows.length - valid.length,
    errors: issues.flat(),
  };
  const policy = options.onInvalid ?? 'reject';
  const importedRows =
    policy === 'skip'
      ? valid
      : policy === 'reject' && importReport.invalidCount
        ? []
        : rows;
  options.importValidated?.(importReport);
  return {
    rows,
    importedRows,
    getImportReport: () => importReport,
    getInferredTypes: () => inference,
  };
}

export function importReportCsv(report: ImportReport): string {
  const text = (value: string) => `"'${value.replaceAll('"', '""')}"`;
  return [
    'line,column,message',
    ...report.errors.map(({ line, column, message }) =>
      [line, text(column), text(message)].join(','),
    ),
  ].join('\r\n');
}
