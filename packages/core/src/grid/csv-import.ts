import type { ImportTable } from './import-table.js';

export type CsvDelimiter = ',' | ';' | '\t' | '|';

const delimiters: readonly CsvDelimiter[] = [',', ';', '\t', '|'];

export interface CsvParseOptions {
  readonly delimiter?: CsvDelimiter | 'auto';
  readonly encoding?: string;
  readonly hasHeader?: boolean;
}

export interface ParsedCsv {
  readonly headers: readonly string[];
  readonly rows: readonly (readonly string[])[];
  readonly delimiter: CsvDelimiter;
  readonly raggedRows: readonly number[];
  readonly sourceLines: readonly number[];
}

function parseRecords(source: string, delimiter: CsvDelimiter) {
  const lines: number[] = [];
  let line = 1;
  let recordLine = 1;
  const records: string[][] = [];
  let record: string[] = [];
  let field = '';
  let state: 'start' | 'plain' | 'quoted' | 'closed' = 'start';

  function finishField() {
    record.push(field);
    field = '';
    state = 'start';
  }

  for (let index = 0; index < source.length; index++) {
    const character = source.charAt(index);
    if (
      character === '\n' ||
      (character === '\r' && source.charAt(index + 1) !== '\n')
    )
      line++;
    if (state === 'quoted') {
      if (character !== '"') field += character;
      else if (source.charAt(index + 1) === '"') {
        field += '"';
        index++;
      } else state = 'closed';
      continue;
    }

    if (character === delimiter) {
      finishField();
    } else if (character === '\r' || character === '\n') {
      if (character === '\r' && source.charAt(index + 1) === '\n') {
        line++;
        index++;
      }
      finishField();
      records.push(record);
      lines.push(recordLine);
      recordLine = line;
      record = [];
    } else if (character === '"' && state === 'start') {
      state = 'quoted';
    } else {
      if (character === '"' || state === 'closed') {
        throw new SyntaxError(
          `Invalid CSV field in record ${records.length + 1}.`,
        );
      }
      field += character;
      state = 'plain';
    }
  }

  if (state === 'quoted') throw new SyntaxError('Unterminated CSV field.');
  if (state !== 'start' || record.length > 0) {
    finishField();
    records.push(record);
    lines.push(recordLine);
  }
  return { records, lines };
}

function detectRecords(source: string): {
  delimiter: CsvDelimiter;
  records: string[][];
  lines: number[];
} {
  let best:
    | {
        delimiter: CsvDelimiter;
        records: string[][];
        lines: number[];
        score: number;
      }
    | undefined;
  let lastError: unknown;
  for (const delimiter of delimiters) {
    try {
      const { records, lines } = parseRecords(source, delimiter);
      const width = records[0]?.length ?? 0;
      const sample = records.slice(0, 20);
      const consistent = sample.filter(
        (record) => record.length === width,
      ).length;
      const score = width > 1 ? consistent / sample.length : 0;
      if (!best || score > best.score)
        best = { delimiter, records, lines, score };
    } catch (error) {
      lastError = error;
    }
  }
  if (!best) throw lastError;
  return best;
}

export function parseCsv(
  file: string | ArrayBuffer | Uint8Array,
  options: CsvParseOptions = {},
): ParsedCsv {
  const source = (
    typeof file === 'string'
      ? file
      : new TextDecoder(options.encoding).decode(file)
  ).replace(/^\uFEFF/u, '');
  const explicit = options.delimiter;
  const { delimiter, records, lines } =
    explicit && explicit !== 'auto'
      ? { delimiter: explicit, ...parseRecords(source, explicit) }
      : detectRecords(source);
  const hasHeader = options.hasHeader !== false;
  const first = records[0] ?? [];
  const headers = hasHeader
    ? first
    : first.map((_, index) => `Column ${index + 1}`);
  const rows = hasHeader ? records.slice(1) : records;
  const raggedRows = rows.flatMap((row, index) =>
    row.length === headers.length ? [] : [index + (hasHeader ? 2 : 1)],
  );
  return {
    headers,
    rows,
    delimiter,
    raggedRows,
    sourceLines: hasHeader ? lines.slice(1) : lines,
  };
}

export interface CsvImportColumn {
  readonly id: string;
  readonly field?: string;
  readonly header?: string;
  readonly importAliases?: readonly string[];
  readonly importRequired?: boolean;
}

export interface CsvImportOptions extends CsvParseOptions {
  readonly format: 'csv';
  readonly file: string | ArrayBuffer | Uint8Array;
  readonly autoMap?: boolean;
  readonly mapping?: Readonly<Record<number, string | null>>;
}

function normalizeHeader(header: string): string {
  return header
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, '');
}

export function mapCsvColumns(
  headers: readonly string[],
  columns: readonly CsvImportColumn[],
  options: Pick<CsvImportOptions, 'autoMap' | 'mapping'> = {},
): readonly (string | null)[] {
  const used = new Set<string>();
  function reserve(id: string): string {
    if (!columns.some((column) => column.id === id)) {
      throw new RangeError(`Unknown CSV import column: ${id}.`);
    }
    if (used.has(id)) throw new RangeError(`CSV columns both map to ${id}.`);
    used.add(id);
    return id;
  }

  const mapping = headers.map((_, index) => {
    const id = options.mapping?.[index];
    return typeof id === 'string' ? reserve(id) : id;
  });
  if (options.autoMap !== false) {
    headers.forEach((header, index) => {
      if (mapping[index] !== undefined) return;
      const normalized = normalizeHeader(header);
      if (!normalized) return;
      const matches = columns.filter(
        (column) =>
          !used.has(column.id) &&
          [
            column.field ?? column.id,
            column.header ?? '',
            ...(column.importAliases ?? []),
          ].some((name) => normalizeHeader(name) === normalized),
      );
      const match = matches[0];
      if (matches.length === 1 && match) mapping[index] = reserve(match.id);
    });
  }
  return mapping.map((id) => id ?? null);
}

export interface ImportMappingOptions {
  readonly autoMap?: boolean;
  readonly mapping?: Readonly<Record<number, string | null>>;
}

/**
 * Maps a parser-neutral table onto grid columns. Shared by CSV, JSON and every
 * registered parser. Cells keep their native type; missing cells become ''.
 */
export function importTable(
  columns: readonly CsvImportColumn[],
  table: ImportTable,
  options: ImportMappingOptions = {},
  label = 'CSV',
) {
  const known = new Set(columns.map((column) => column.id));
  const explicit = options.mapping ?? {};
  const taken = new Set(
    Object.values(explicit).filter(
      (id): id is string => typeof id === 'string',
    ),
  );
  const hinted: Record<number, string | null> = {};
  (table.columnIds ?? []).forEach((id, index) => {
    if (id && known.has(id) && !taken.has(id)) {
      taken.add(id);
      hinted[index] = id;
    }
  });
  const mapping = mapCsvColumns(table.headers, columns, {
    autoMap: options.autoMap,
    mapping: { ...hinted, ...explicit },
  });
  for (const column of columns) {
    if (column.importRequired && !mapping.includes(column.id)) {
      throw new RangeError(
        `${label} import requires a mapping for ${column.id}.`,
      );
    }
  }
  const fields = new Map(
    columns.map((column) => [column.id, column.field ?? column.id]),
  );
  const importedRows = table.rows.map((row) =>
    Object.fromEntries(
      mapping.flatMap((id, index) => {
        const field = id === null ? undefined : fields.get(id);
        return field === undefined
          ? []
          : [[field, row[index] === undefined ? '' : row[index]]];
      }),
    ),
  );
  return { mapping, importedRows };
}

export function importCsv(
  columns: readonly CsvImportColumn[],
  options: CsvImportOptions,
) {
  const parsed = parseCsv(options.file, options);
  return { ...parsed, ...importTable(columns, parsed, options) };
}
