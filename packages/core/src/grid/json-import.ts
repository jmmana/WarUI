import { importTable, type CsvImportColumn } from './csv-import.js';
import type { ImportCell, ImportTable } from './import-table.js';

/**
 * GRID-A20-F20: JSON input to the parser-neutral `ImportTable`.
 * Accepts arrays of objects, arrays of arrays and the schema-wrapped export of
 * `exportData({ format: 'json', json: { includeSchema: true } })`.
 */
export interface JsonImportParseOptions {
  /** Dot path to the rows array, for example `data.items`. */
  readonly rowsPath?: string;
  /** Turn nested objects into dot-path columns (`address.city`). */
  readonly flattenNested?: boolean;
  /** Deepest object level that is flattened; deeper values become JSON text. Default 8. */
  readonly maxDepth?: number;
  /** Arrays of arrays: first row is the header unless false. */
  readonly hasHeader?: boolean;
  readonly encoding?: string;
}

export interface JsonImportOptions extends JsonImportParseOptions {
  readonly format: 'json';
  readonly text?: string;
  readonly file?: string | ArrayBuffer | Uint8Array;
  readonly autoMap?: boolean;
  readonly mapping?: Readonly<Record<number, string | null>>;
}

/** Thrown for malformed JSON text; position is engine independent. */
export class JsonImportSyntaxError extends SyntaxError {
  constructor(
    readonly reason: string,
    readonly offset: number,
    readonly line: number,
    readonly column: number,
  ) {
    super(
      `Invalid JSON at line ${line}, column ${column} (offset ${offset}): ${reason}.`,
    );
    this.name = 'JsonImportSyntaxError';
  }
}

/** Thrown when the JSON is valid but is not an importable shape. */
export class JsonImportShapeError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'JsonImportShapeError';
  }
}

const whitespace = new Set([' ', '\t', '\n', '\r']);
const numberPattern = /-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/y;

/** Small strict JSON scanner; returns where and why `text` is not JSON. */
export function locateJsonError(
  text: string,
): { offset: number; reason: string } | undefined {
  const length = text.length;
  let index = 0;
  const stack: string[] = [];
  let mode: 'value' | 'valueOrEnd' | 'key' | 'keyOrEnd' | 'after' = 'value';
  const fail = (offset: number, reason: string) => ({ offset, reason });

  function skipSpace() {
    while (index < length && whitespace.has(text.charAt(index))) index++;
  }
  function scanString(): { offset: number; reason: string } | undefined {
    index++;
    for (;;) {
      if (index >= length) return fail(length, 'Unterminated string');
      const character = text.charAt(index);
      if (character === '"') {
        index++;
        return undefined;
      }
      if (character < ' ')
        return fail(index, 'Unescaped control character in string');
      if (character === '\\') {
        const next = text.charAt(index + 1);
        if ('"\\/bfnrt'.includes(next) && next !== '') index += 2;
        else if (
          next === 'u' &&
          /^[0-9a-fA-F]{4}$/u.test(text.slice(index + 2, index + 6))
        )
          index += 6;
        else return fail(index, 'Invalid escape sequence in string');
      } else index++;
    }
  }

  for (;;) {
    skipSpace();
    if (mode === 'after') {
      const top = stack[stack.length - 1];
      if (top === undefined)
        return index < length
          ? fail(index, 'Unexpected data after the JSON value')
          : undefined;
      if (index >= length) return fail(index, 'Unexpected end of JSON input');
      const character = text.charAt(index);
      const close = top === '{' ? '}' : ']';
      if (character === ',') {
        index++;
        mode = top === '{' ? 'key' : 'value';
      } else if (character === close) {
        index++;
        stack.pop();
      } else return fail(index, `Expected "," or "${close}"`);
      continue;
    }
    if (index >= length) return fail(index, 'Unexpected end of JSON input');
    const character = text.charAt(index);
    if (mode === 'key' || mode === 'keyOrEnd') {
      if (character === '}' && mode === 'keyOrEnd') {
        index++;
        stack.pop();
        mode = 'after';
        continue;
      }
      if (character !== '"')
        return fail(index, 'Expected a property name in double quotes');
      const problem = scanString();
      if (problem) return problem;
      skipSpace();
      if (text.charAt(index) !== ':')
        return fail(index, 'Expected ":" after the property name');
      index++;
      mode = 'value';
      continue;
    }
    if (character === ']' && mode === 'valueOrEnd') {
      index++;
      stack.pop();
      mode = 'after';
    } else if (character === '{' || character === '[') {
      index++;
      stack.push(character);
      mode = character === '{' ? 'keyOrEnd' : 'valueOrEnd';
    } else if (character === '"') {
      const problem = scanString();
      if (problem) return problem;
      mode = 'after';
    } else {
      const literal = ['true', 'false', 'null'].find((word) =>
        text.startsWith(word, index),
      );
      if (literal) index += literal.length;
      else {
        numberPattern.lastIndex = index;
        const match = numberPattern.exec(text);
        if (!match) return fail(index, 'Unexpected token');
        index += match[0].length;
      }
      mode = 'after';
    }
  }
}

function positionOf(text: string, offset: number) {
  let line = 1;
  let column = 1;
  for (let index = 0; index < offset && index < text.length; index++) {
    const character = text.charAt(index);
    if (
      character === '\n' ||
      (character === '\r' && text.charAt(index + 1) !== '\n')
    ) {
      line++;
      column = 1;
    } else if (character !== '\r') column++;
    else column = 1;
  }
  return { line, column };
}

export function parseJsonText(text: string): unknown {
  const source = text.replace(/^﻿/u, '');
  try {
    return JSON.parse(source);
  } catch {
    const found = locateJsonError(source) ?? {
      offset: 0,
      reason: 'Unexpected token',
    };
    const { line, column } = positionOf(source, found.offset);
    throw new JsonImportSyntaxError(found.reason, found.offset, line, column);
  }
}

type Plain = Record<string, unknown>;

function isPlain(value: unknown): value is Plain {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function getPath(value: unknown, path: string): unknown {
  let current = value;
  for (const part of path.split('.')) {
    if (!isPlain(current) || !Object.hasOwn(current, part)) return undefined;
    current = current[part];
  }
  return current;
}

function toCell(value: unknown): ImportCell {
  if (value === null || value === undefined) return null;
  if (
    typeof value === 'string' ||
    typeof value === 'boolean' ||
    (typeof value === 'number' && Number.isFinite(value))
  )
    return value;
  if (typeof value === 'number') return null;
  return JSON.stringify(value) ?? null;
}

function toDate(value: unknown): ImportCell {
  if (typeof value === 'string' || typeof value === 'number') {
    const date = new Date(value);
    if (
      Number.isFinite(date.getTime()) &&
      (typeof value === 'number' || /^\d{4}-\d{2}-\d{2}/u.test(value))
    )
      return date;
  }
  return toCell(value);
}

function flatten(
  value: Plain,
  maxDepth: number,
  prefix = '',
  depth = 1,
  out: Map<string, unknown> = new Map(),
) {
  for (const [key, entry] of Object.entries(value)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (isPlain(entry) && depth <= maxDepth && Object.keys(entry).length > 0)
      flatten(entry, maxDepth, path, depth + 1, out);
    else out.set(path, entry);
  }
  return out;
}

function candidateKeys(value: Plain): string[] {
  return Object.keys(value).filter((key) => Array.isArray(value[key]));
}

function isSchemaWrapped(
  value: unknown,
): value is { schema: unknown[]; rows: unknown[] } {
  return (
    isPlain(value) && Array.isArray(value.schema) && Array.isArray(value.rows)
  );
}

function fromSchema(value: {
  schema: unknown[];
  rows: unknown[];
}): ImportTable {
  const schema = value.schema.map((entry, index) => {
    if (!isPlain(entry) || typeof entry.id !== 'string')
      throw new JsonImportShapeError(
        `Schema entry ${index + 1} needs a string "id".`,
      );
    return {
      id: entry.id,
      header: typeof entry.header === 'string' ? entry.header : entry.id,
      key: typeof entry.key === 'string' ? entry.key : entry.id,
      type: entry.type,
    };
  });
  const rows = value.rows.map((row, index) => {
    if (!Array.isArray(row) && !isPlain(row))
      throw new JsonImportShapeError(
        `Row ${index + 1} must be an object or an array.`,
      );
    return schema.map((column, position) => {
      const raw: unknown = Array.isArray(row)
        ? row[position]
        : Object.hasOwn(row, column.key)
          ? row[column.key]
          : getPath(row, column.key);
      return column.type === 'date' ? toDate(raw) : toCell(raw);
    });
  });
  return {
    headers: schema.map(({ header }) => header),
    columnIds: schema.map(({ id }) => id),
    rows,
    sourceLines: rows.map((_, index) => index + 1),
  };
}

export function jsonToImportTable(
  data: unknown,
  options: JsonImportParseOptions = {},
): ImportTable {
  let root = data;
  if (options.rowsPath?.trim()) {
    const path = options.rowsPath.trim();
    root = getPath(data, path);
    if (root === undefined)
      throw new JsonImportShapeError(
        `rowsPath "${path}" was not found in the JSON document.`,
      );
  }
  if (isSchemaWrapped(root)) return fromSchema(root);
  if (!Array.isArray(root)) {
    if (isPlain(root)) {
      const keys = candidateKeys(root);
      throw new JsonImportShapeError(
        options.rowsPath?.trim()
          ? `rowsPath "${options.rowsPath.trim()}" points to an object, not an array of rows.`
          : keys.length
            ? `The JSON root is an object. Set rowsPath to one of its array properties: ${keys.join(', ')}.`
            : 'The JSON root is an object with no array properties; expected an array of rows.',
      );
    }
    throw new JsonImportShapeError('Expected an array of rows.');
  }
  if (root.length === 0) return { headers: [], rows: [], sourceLines: [] };
  const arrays = Array.isArray(root[0]);
  const bad = root.findIndex((entry) =>
    arrays ? !Array.isArray(entry) : !isPlain(entry),
  );
  if (bad >= 0)
    throw new JsonImportShapeError(
      `Rows must all be objects or all be arrays (row ${bad + 1} differs).`,
    );
  if (arrays) {
    const lines = root as unknown[][];
    const hasHeader = options.hasHeader !== false;
    const width = Math.max(...lines.map((row) => row.length));
    const first = lines[0] ?? [];
    const headers = hasHeader
      ? first.map((cell) => String(toCell(cell) ?? ''))
      : Array.from({ length: width }, (_, index) => `Column ${index + 1}`);
    const body = hasHeader ? lines.slice(1) : lines;
    return {
      headers,
      rows: body.map((row) => row.map(toCell)),
      sourceLines: body.map((_, index) => index + (hasHeader ? 2 : 1)),
    };
  }
  const maxDepth = Math.max(0, Math.floor(options.maxDepth ?? 8));
  const records = (root as Plain[]).map((row) =>
    options.flattenNested
      ? flatten(row, maxDepth)
      : new Map(Object.entries(row)),
  );
  const headers: string[] = [];
  const seen = new Set<string>();
  for (const record of records)
    for (const key of record.keys())
      if (!seen.has(key)) {
        seen.add(key);
        headers.push(key);
      }
  return {
    headers,
    rows: records.map((record) =>
      headers.map((key) => toCell(record.get(key))),
    ),
    sourceLines: records.map((_, index) => index + 1),
  };
}

export function parseJsonImport(
  input: string | ArrayBuffer | Uint8Array,
  options: JsonImportParseOptions = {},
): ImportTable {
  const text =
    typeof input === 'string'
      ? input
      : new TextDecoder(options.encoding).decode(input);
  return jsonToImportTable(parseJsonText(text), options);
}

/** Headless JSON import through the shared mapping step. */
export function importJson(
  columns: readonly CsvImportColumn[],
  options: JsonImportOptions,
) {
  const input = options.text ?? options.file;
  if (input === undefined)
    throw new RangeError('JSON import needs `text` or `file`.');
  const parsed = parseJsonImport(input, options);
  return { ...parsed, ...importTable(columns, parsed, options, 'JSON') };
}
