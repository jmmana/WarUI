import { parseCsv, type CsvDelimiter } from './csv-import.js';
import type { ImportCell, ImportTable } from './import-table.js';
import { parseJsonImport } from './json-import.js';
import { NdjsonImportError, parseNdjson } from './ndjson.js';

/**
 * GRID-A20-F24: import parser registry. Parsers stream header and row records
 * that are collected into the parser-neutral `ImportTable`.
 */
export type ImportInput = string | ArrayBuffer | Uint8Array;

export interface ImportParseOptions {
  readonly hasHeader?: boolean;
  readonly encoding?: string;
  readonly delimiter?: CsvDelimiter | 'auto';
  readonly rowsPath?: string;
  readonly flattenNested?: boolean;
  readonly maxDepth?: number;
  readonly [option: string]: unknown;
}

export type ImportParserEvent =
  | { readonly type: 'header'; readonly values: readonly ImportCell[] }
  | {
      readonly type: 'row';
      readonly values: readonly ImportCell[];
      readonly line: number;
    };

export interface ImportParser {
  readonly id: string;
  readonly label?: string;
  /** File extensions without the dot, case-insensitive. */
  readonly extensions: readonly string[];
  readonly mimeTypes: readonly string[];
  sniff?(sample: string): boolean;
  parse(
    input: ImportInput,
    options: ImportParseOptions,
  ): AsyncIterable<ImportParserEvent>;
}

export interface ImportParserRegistration {
  readonly replace?: boolean;
  /** Higher wins when several sniff() functions match. Default 0. */
  readonly priority?: number;
}

export class ImportParserError extends Error {
  constructor(
    message: string,
    readonly parserId: string,
    readonly line?: number,
    options?: { cause?: unknown },
  ) {
    super(
      line === undefined
        ? `[${parserId}] ${message}`
        : `[${parserId}] line ${line}: ${message}`,
      options,
    );
    this.name = 'ImportParserError';
  }
}

export class UnsupportedImportFormatError extends Error {
  constructor(readonly accepted: readonly string[]) {
    super(`Unsupported file type. Accepted types: ${accepted.join(', ')}.`);
    this.name = 'UnsupportedImportFormatError';
  }
}

interface Entry {
  readonly parser: ImportParser;
  readonly priority: number;
  readonly order: number;
}
const registry = new Map<string, Entry>();
let counter = 0;

const normalizeExtension = (value: string) =>
  value.trim().replace(/^\./u, '').toLowerCase();

export function registerImportParser(
  parser: ImportParser,
  options: ImportParserRegistration = {},
): () => void {
  if (!parser.id || typeof parser.parse !== 'function')
    throw new TypeError('An import parser needs an id and a parse() function.');
  if (registry.has(parser.id) && !options.replace)
    throw new RangeError(`Import parser "${parser.id}" is already registered.`);
  registry.set(parser.id, {
    parser,
    priority: options.priority ?? 0,
    order: counter++,
  });
  return () => {
    if (registry.get(parser.id)?.parser === parser) registry.delete(parser.id);
  };
}

export function unregisterImportParser(id: string): boolean {
  return registry.delete(id);
}

export function getImportParsers(): readonly ImportParser[] {
  return [...registry.values()]
    .sort((a, b) => a.order - b.order)
    .map(({ parser }) => parser);
}

/** Wraps a synchronous table parser (CSV, JSON, XLSX) as streaming events. */
// eslint-disable-next-line @typescript-eslint/require-await
export async function* importTableEvents(
  table: ImportTable,
): AsyncGenerator<ImportParserEvent> {
  yield { type: 'header', values: table.headers };
  for (const [index, values] of table.rows.entries())
    yield { type: 'row', values, line: table.sourceLines[index] ?? index + 1 };
}

const csvParser: ImportParser = {
  id: 'csv',
  label: 'CSV',
  extensions: ['csv', 'tsv'],
  mimeTypes: ['text/csv', 'text/tab-separated-values'],
  parse: (input, options) =>
    importTableEvents(
      parseCsv(input, {
        delimiter: options.delimiter,
        encoding: options.encoding,
        hasHeader: options.hasHeader,
      }),
    ),
};

const jsonParser: ImportParser = {
  id: 'json',
  label: 'JSON',
  extensions: ['json'],
  mimeTypes: ['application/json'],
  sniff: (sample) =>
    /^\s*(?:\{\s*(?:"|\})|\[\s*(?:["{[\]\d-]|true|false|null))/u.test(sample),
  parse: (input, options) => importTableEvents(parseJsonImport(input, options)),
};

const xlsxParser: ImportParser = {
  id: 'xlsx',
  label: 'Excel workbook',
  extensions: ['xlsx', 'xlsm'],
  mimeTypes: [
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-excel.sheet.macroEnabled.12',
  ],
  // A ZIP archive that names workbook parts near its start.
  sniff: (sample) =>
    sample.startsWith('PK\u0003\u0004') &&
    (sample.includes('xl/') || sample.includes('[Content_Types].xml')),
  // The workbook reader is loaded on first use, so grids without Excel import do not ship it.
  parse: async function* (input, options) {
    const { parseXlsxImport } = await import('./xlsx-import.js');
    yield* importTableEvents(
      parseXlsxImport(input, {
        ...(typeof options.sheet === 'string' || typeof options.sheet === 'number'
          ? { sheet: options.sheet }
          : {}),
        ...(typeof options.headerRow === 'number' && { headerRow: options.headerRow }),
        ...(options.hasHeader !== undefined && { hasHeader: options.hasHeader }),
        ...(typeof options.range === 'string' && { range: options.range }),
        ...((options.readFormulas === 'cachedValue' ||
          options.readFormulas === 'formulaText') && {
          readFormulas: options.readFormulas,
        }),
        ...(options.fillMerged === true && { fillMerged: true }),
      }),
    );
  },
};

/** GRID-A20-F47: invalid lines throw with their line number; use `importNdjson` to skip and report them. */
const ndjsonParser: ImportParser = {
  id: 'ndjson',
  label: 'NDJSON',
  extensions: ['ndjson', 'jsonl'],
  mimeTypes: ['application/x-ndjson', 'application/jsonl'],
  sniff: (sample) => {
    const lines = sample.split('\n').filter((line) => line.trim() !== '');
    return (
      lines.length >= 2 &&
      lines
        .slice(0, 5)
        .every((line) => /^\s*\{.*\}\s*$/u.test(line))
    );
  },
  parse: (input, options) => {
    const text =
      typeof input === 'string'
        ? input
        : new TextDecoder(
            typeof options.encoding === 'string' ? options.encoding : 'utf-8',
          ).decode(input instanceof Uint8Array ? input : new Uint8Array(input));
    let table;
    try {
      table = parseNdjson(text, { onInvalid: 'fail' }).table;
    } catch (error) {
      if (error instanceof NdjsonImportError)
        throw new ImportParserError(error.reason, 'ndjson', error.line, {
          cause: error,
        });
      throw error;
    }
    return importTableEvents(table);
  },
};

/** Built-in parsers, registered in order. */
const builtInParsers: readonly ImportParser[] = [
  csvParser,
  jsonParser,
  xlsxParser,
  ndjsonParser,
];

export function resetImportParsers(): void {
  registry.clear();
  for (const parser of builtInParsers)
    registerImportParser(
      parser,
      parser.id === 'ndjson' ? { priority: 1 } : undefined,
    );
}
resetImportParsers();

export interface ImportDetectionInput {
  readonly format?: string;
  readonly input?: ImportInput;
  readonly fileName?: string;
  readonly mimeType?: string;
}

function sampleOf(input: ImportInput | undefined): string {
  if (input === undefined) return '';
  if (typeof input === 'string') return input.slice(0, 4096);
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
  return new TextDecoder().decode(bytes.subarray(0, 4096));
}

export function acceptedImportTypes(): string[] {
  return getImportParsers().map(
    ({ id, label, extensions }) =>
      `${label ?? id}${extensions.length ? ` (${extensions.map((e) => `.${normalizeExtension(e)}`).join(', ')})` : ''}`,
  );
}

/** Explicit format, then sniff, then extension, then MIME type. */
export function detectImportParser(
  source: ImportDetectionInput,
): ImportParser | undefined {
  if (source.format) {
    const entry = registry.get(source.format);
    if (!entry) throw new UnsupportedImportFormatError(acceptedImportTypes());
    return entry.parser;
  }
  const ranked = [...registry.values()].sort(
    (a, b) => b.priority - a.priority || a.order - b.order,
  );
  const sample = sampleOf(source.input);
  if (sample) {
    const hit = ranked.find(({ parser }) => {
      try {
        return parser.sniff?.(sample) === true;
      } catch {
        return false;
      }
    });
    if (hit) return hit.parser;
  }
  const extension = /\.([^./\\]+)$/u.exec(source.fileName ?? '')?.[1];
  if (extension) {
    const wanted = normalizeExtension(extension);
    const hit = ranked.find(({ parser }) =>
      parser.extensions.some((e) => normalizeExtension(e) === wanted),
    );
    if (hit) return hit.parser;
  }
  const mime = source.mimeType?.split(';')[0]?.trim().toLowerCase();
  if (mime)
    return ranked.find(({ parser }) =>
      parser.mimeTypes.some((m) => m.toLowerCase() === mime),
    )?.parser;
  return undefined;
}

export interface ImportSourceOptions extends ImportParseOptions {
  readonly format?: string;
  readonly file?: ImportInput;
  readonly text?: string;
  readonly fileName?: string;
  readonly mimeType?: string;
}

export async function collectImportTable(
  parser: ImportParser,
  input: ImportInput,
  options: ImportParseOptions = {},
): Promise<ImportTable> {
  let headers: ImportCell[] | undefined;
  const rows: ImportCell[][] = [];
  const lines: number[] = [];
  let last: number | undefined;
  try {
    for await (const event of parser.parse(input, options)) {
      if (event.type === 'header') {
        if (headers)
          throw new ImportParserError(
            'Duplicate header record.',
            parser.id,
            last,
          );
        headers = [...event.values];
        continue;
      }
      if (!headers && options.hasHeader !== false)
        throw new ImportParserError(
          'The parser yielded rows without a header; set hasHeader:false to use synthetic column names.',
          parser.id,
          event.line,
        );
      last = Number.isFinite(event.line) ? event.line : rows.length + 1;
      rows.push(
        event.values.map((value) =>
          value === undefined || value === null
            ? null
            : value instanceof Date ||
                typeof value === 'string' ||
                typeof value === 'number' ||
                typeof value === 'boolean'
              ? value
              : String(value),
        ),
      );
      lines.push(last);
    }
  } catch (cause) {
    if (cause instanceof ImportParserError) throw cause;
    throw new ImportParserError(
      cause instanceof Error ? cause.message : 'Parsing failed.',
      parser.id,
      last,
      { cause },
    );
  }
  if (!headers) {
    if (options.hasHeader !== false)
      throw new ImportParserError(
        'The parser yielded no header; set hasHeader:false to use synthetic column names.',
        parser.id,
      );
    const width = Math.max(0, ...rows.map((row) => row.length));
    headers = Array.from({ length: width }, (_, i) => `Column ${i + 1}`);
  }
  return {
    headers: headers.map((value) => String(value ?? '')),
    rows,
    sourceLines: lines,
  };
}

export async function parseImportTable(
  options: ImportSourceOptions,
): Promise<ImportTable> {
  const input = options.text ?? options.file;
  if (input === undefined)
    throw new RangeError('Import needs `text` or `file`.');
  const parser = detectImportParser({
    format: options.format,
    input,
    fileName: options.fileName,
    mimeType: options.mimeType,
  });
  if (!parser) throw new UnsupportedImportFormatError(acceptedImportTypes());
  return collectImportTable(parser, input, options);
}
