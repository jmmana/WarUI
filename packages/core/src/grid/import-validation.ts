import {
  importCsv,
  type CsvImportColumn,
  type CsvImportOptions,
} from './csv-import.js';

export type ImportValue = string | number | boolean | Date | undefined;
export type ImportRow = Readonly<Record<string, ImportValue>>;
export type InvalidImportPolicy = 'reject' | 'skip' | 'importWithErrors';

export interface ValidatedImportColumn extends CsvImportColumn {
  readonly importType?: 'string' | 'number' | 'boolean' | 'date';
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
export interface ImportValidationOptions extends CsvImportOptions {
  readonly onInvalid?: InvalidImportPolicy;
  readonly strict?: boolean;
  readonly existingRows?: readonly ImportRow[];
  readonly concurrency?: number;
  readonly importValidated?: (report: ImportReport) => void;
}

function coerce(
  raw: string,
  type: ValidatedImportColumn['importType'],
  strict: boolean,
): ImportValue {
  if (!type || type === 'string') return raw;
  const value = strict ? raw : raw.trim();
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
  value: ImportValue,
): string | number | boolean | undefined {
  return value instanceof Date ? value.getTime() : value;
}

export async function validateImport(
  columns: readonly ValidatedImportColumn[],
  options: ImportValidationOptions,
) {
  const imported = importCsv(columns, options);
  const sourcePositions = new Map(
    imported.mapping.flatMap((id, index) =>
      id === null ? [] : [[id, index] as const],
    ),
  );
  const rows: ImportRow[] = [];
  const issues: ImportIssue[][] = imported.rows.map(() => []);
  const unique = new Map(
    columns
      .filter(({ unique }) => unique)
      .map((column) => {
        const field = column.field ?? column.id;
        return [
          column.id,
          new Set(
            options.existingRows?.map((row) => uniquenessKey(row[field])),
          ),
        ] as const;
      }),
  );
  const report = (index: number, column: string, message: string) => {
    issues[index]?.push({
      line: imported.sourceLines[index] ?? index + 1,
      column,
      message,
    });
  };

  imported.rows.forEach((source, index) => {
    const entries = columns.flatMap((column): [string, ImportValue][] => {
      const sourcePosition = sourcePositions.get(column.id);
      const raw =
        sourcePosition === undefined ? undefined : source[sourcePosition];
      if (column.required && (raw === undefined || raw.trim() === '')) {
        report(index, column.id, 'Value is required.');
      }
      if (raw === undefined) return [];
      const value = coerce(raw, column.importType, options.strict === true);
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
    });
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
              row[column.field ?? column.id],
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
  return { rows, importedRows, getImportReport: () => importReport };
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
