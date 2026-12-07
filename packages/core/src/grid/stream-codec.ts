/**
 * GRID-A20-F25: chunk encoders and decoders for streaming export and import.
 *
 * The same functions run in the calling thread or inside the streaming worker
 * (`startStreamWorker`), so worker output is byte-identical to main-thread
 * output. Each encoder or decoder keeps O(1) state between chunks (a running
 * CRC, offsets, at most one partial line or field), so memory stays bounded by
 * the chunk size and never grows with the row count.
 */
import { csvQuoter, type CsvDialect } from './csv-export.js';
import { parseCsv, type CsvDelimiter } from './csv-import.js';
import type { ImportCell } from './import-table.js';
import { isDangerousGridKey } from './safe-import.js';
import { crc32 } from './zip-store.js';

export type StreamExportFormat = 'csv' | 'jsonl' | 'xlsx';
export type StreamImportFormat = 'csv' | 'jsonl';

/** A prepared CSV cell. `{ verbatim }` is written as is, without quoting. */
export type StreamCsvCell =
  | string
  | number
  | boolean
  | bigint
  | Date
  | null
  | undefined
  | { readonly verbatim: string };

export interface StreamZipPart {
  readonly name: string;
  readonly text: string;
}

export type StreamEncoderSpec =
  | { readonly format: 'csv'; readonly csv?: CsvDialect }
  | { readonly format: 'jsonl' }
  | {
      readonly format: 'xlsx';
      /** Parts written before the streamed entry. */
      readonly parts: readonly StreamZipPart[];
      /** Name and leading XML of the streamed worksheet entry. */
      readonly streamed: { readonly name: string; readonly prefix: string };
    };

/** Closing data for the xlsx encoder: worksheet suffix and parts written after it. */
export interface StreamEncoderEnd {
  readonly suffix?: string;
  readonly parts?: readonly StreamZipPart[];
}

export interface StreamEncoder {
  begin(): Uint8Array;
  /** CSV: cell arrays. JSON Lines: JSON values. XLSX: `<row>` XML strings. */
  rows(rows: readonly unknown[]): Uint8Array;
  end(final?: StreamEncoderEnd): Uint8Array;
}

const encoder = new TextEncoder();
/** A fresh zero-length chunk: chunk buffers are transferred, so none may be shared. */
const none = () => new Uint8Array(0);
const ZIP32_LIMIT = 0xffffffff;

function concat(chunks: readonly Uint8Array[]): Uint8Array {
  const length = chunks.reduce((size, chunk) => size + chunk.length, 0);
  const out = new Uint8Array(length);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.length;
  }
  return out;
}

function csvEncoder(dialect: CsvDialect): StreamEncoder {
  const quote = csvQuoter(dialect);
  const delimiter = dialect.delimiter ?? ',';
  const lineEnding = dialect.lineEnding ?? '\r\n';
  let count = 0;
  return {
    begin: () => (dialect.includeBom ? encoder.encode('\uFEFF') : none()),
    rows(rows) {
      let text = '';
      for (const row of rows as readonly (readonly StreamCsvCell[])[]) {
        if (count++) text += lineEnding;
        text += row
          .map((cell) =>
            cell !== null && typeof cell === 'object' && 'verbatim' in cell
              ? cell.verbatim
              : quote(cell),
          )
          .join(delimiter);
      }
      return encoder.encode(text);
    },
    end: () =>
      dialect.lineEnding && count ? encoder.encode(lineEnding) : none(),
  };
}

function jsonlEncoder(): StreamEncoder {
  return {
    begin: () => none(),
    rows: (rows) =>
      encoder.encode(rows.map((row) => `${JSON.stringify(row)}\n`).join('')),
    end: () => none(),
  };
}

interface ZipEntry {
  readonly name: Uint8Array;
  readonly crc: number;
  readonly size: number;
  readonly offset: number;
  readonly flags: number;
}

/**
 * A ZIP32 writer with stored (uncompressed) entries. Fixed parts carry their
 * sizes in the local header; the streamed entry sets general purpose bit 3 and
 * writes its CRC and sizes in a data descriptor after the data.
 */
function zipEncoder(spec: Extract<StreamEncoderSpec, { format: 'xlsx' }>): StreamEncoder {
  const entries: ZipEntry[] = [];
  let offset = 0;
  let crc = 0;
  let size = 0;
  let streamedName = encoder.encode(spec.streamed.name);
  let streamedOffset = 0;
  const guard = (adding: number) => {
    if (offset + adding > ZIP32_LIMIT)
      throw new RangeError(
        'The streamed workbook exceeds the 4 GiB ZIP32 limit. Use CSV or JSON Lines.',
      );
  };
  const localHeader = (
    name: Uint8Array,
    flags: number,
    entryCrc: number,
    entrySize: number,
  ) => {
    const header = new Uint8Array(30 + name.length);
    const view = new DataView(header.buffer);
    view.setUint32(0, 0x04034b50, true);
    view.setUint16(4, 20, true);
    view.setUint16(6, flags, true);
    view.setUint16(12, 33, true);
    view.setUint32(14, entryCrc, true);
    view.setUint32(18, entrySize, true);
    view.setUint32(22, entrySize, true);
    view.setUint16(26, name.length, true);
    header.set(name, 30);
    return header;
  };
  const fixed = (part: StreamZipPart): Uint8Array => {
    const name = encoder.encode(part.name);
    const bytes = encoder.encode(part.text);
    const entryCrc = crc32(bytes);
    const header = localHeader(name, 0x0800, entryCrc, bytes.length);
    guard(header.length + bytes.length);
    entries.push({ name, crc: entryCrc, size: bytes.length, offset, flags: 0x0800 });
    offset += header.length + bytes.length;
    return concat([header, bytes]);
  };
  const data = (bytes: Uint8Array): Uint8Array => {
    guard(bytes.length);
    crc = crc32(bytes, crc);
    size += bytes.length;
    offset += bytes.length;
    return bytes;
  };
  return {
    begin() {
      const chunks = spec.parts.map(fixed);
      streamedName = encoder.encode(spec.streamed.name);
      streamedOffset = offset;
      const header = localHeader(streamedName, 0x0808, 0, 0);
      guard(header.length);
      offset += header.length;
      chunks.push(header, data(encoder.encode(spec.streamed.prefix)));
      return concat(chunks);
    },
    rows: (rows) => data(encoder.encode((rows as readonly string[]).join(''))),
    end(final = {}) {
      const chunks = [data(encoder.encode(final.suffix ?? ''))];
      const descriptor = new Uint8Array(16);
      const view = new DataView(descriptor.buffer);
      view.setUint32(0, 0x08074b50, true);
      view.setUint32(4, crc, true);
      view.setUint32(8, size, true);
      view.setUint32(12, size, true);
      guard(16);
      offset += 16;
      chunks.push(descriptor);
      entries.push({
        name: streamedName,
        crc,
        size,
        offset: streamedOffset,
        flags: 0x0808,
      });
      for (const part of final.parts ?? []) chunks.push(fixed(part));
      const directoryStart = offset;
      for (const entry of entries) {
        const record = new Uint8Array(46 + entry.name.length);
        const dir = new DataView(record.buffer);
        dir.setUint32(0, 0x02014b50, true);
        dir.setUint16(4, 20, true);
        dir.setUint16(6, 20, true);
        dir.setUint16(8, entry.flags, true);
        dir.setUint16(14, 33, true);
        dir.setUint32(16, entry.crc, true);
        dir.setUint32(20, entry.size, true);
        dir.setUint32(24, entry.size, true);
        dir.setUint16(28, entry.name.length, true);
        dir.setUint32(42, entry.offset, true);
        record.set(entry.name, 46);
        guard(record.length);
        offset += record.length;
        chunks.push(record);
      }
      const eocd = new Uint8Array(22);
      const tail = new DataView(eocd.buffer);
      tail.setUint32(0, 0x06054b50, true);
      tail.setUint16(8, entries.length, true);
      tail.setUint16(10, entries.length, true);
      tail.setUint32(12, offset - directoryStart, true);
      tail.setUint32(16, directoryStart, true);
      chunks.push(eocd);
      return concat(chunks);
    },
  };
}

/** Creates the chunk encoder for a streaming export. */
export function createStreamEncoder(spec: StreamEncoderSpec): StreamEncoder {
  if (spec.format === 'csv') return csvEncoder(spec.csv ?? {});
  if (spec.format === 'jsonl') return jsonlEncoder();
  if (spec.format === 'xlsx') return zipEncoder(spec);
  throw new RangeError(
    `Unsupported streaming format "${(spec as { format: string }).format}".`,
  );
}

// ---------------------------------------------------------------------------
// Decoders

export interface StreamDecoderSpec {
  readonly format: StreamImportFormat;
  /** CSV only. `auto` (default) detects it from the first 64 KiB. */
  readonly delimiter?: CsvDelimiter | 'auto';
  /** Text encoding label for TextDecoder. Default utf-8; a BOM is skipped. */
  readonly encoding?: string;
}

/** One decoded source record: CSV cells, a JSON Lines object, or a per-line error. */
export type DecodedRecord =
  | { readonly line: number; readonly values: readonly ImportCell[] }
  | {
      readonly line: number;
      readonly object: Readonly<Record<string, ImportCell>>;
    }
  | { readonly line: number; readonly error: string };

export interface StreamDecoder {
  push(bytes: Uint8Array): DecodedRecord[];
  end(): DecodedRecord[];
  /** The CSV delimiter in use, once known. */
  readonly delimiter: CsvDelimiter | undefined;
}

const sniffBytes = 65_536;

/**
 * Incremental twin of the `parseCsv` state machine: identical quoting, line
 * counting and errors, but it can stop at any character and resume with the
 * next chunk. Only a trailing `\r` or `"` that needs one character of
 * lookahead is carried over.
 */
function csvRecordReader(delimiter: CsvDelimiter) {
  let line = 1;
  let recordLine = 1;
  let record: ImportCell[] = [];
  let field = '';
  let state: 'start' | 'plain' | 'quoted' | 'closed' = 'start';
  let carry = '';
  const finishField = () => {
    record.push(field);
    field = '';
    state = 'start';
  };
  return (text: string, final: boolean): DecodedRecord[] => {
    const out: DecodedRecord[] = [];
    const source = carry + text;
    carry = '';
    let index = 0;
    for (; index < source.length; index++) {
      const character = source.charAt(index);
      const atEnd = index + 1 >= source.length;
      if (
        atEnd &&
        !final &&
        (character === '\r' || (state === 'quoted' && character === '"'))
      )
        break;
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
      if (character === delimiter) finishField();
      else if (character === '\r' || character === '\n') {
        if (character === '\r' && source.charAt(index + 1) === '\n') {
          line++;
          index++;
        }
        finishField();
        out.push({ line: recordLine, values: record });
        recordLine = line;
        record = [];
      } else if (character === '"' && state === 'start') state = 'quoted';
      else {
        if (character === '"' || state === 'closed')
          throw new SyntaxError(`Invalid CSV field on line ${line}.`);
        field += character;
        state = 'plain';
      }
    }
    carry = source.slice(index);
    if (final) {
      if (state === 'quoted') throw new SyntaxError('Unterminated CSV field.');
      if (state !== 'start' || record.length > 0) {
        finishField();
        out.push({ line: recordLine, values: record });
        record = [];
      }
    }
    return out;
  };
}

function sniffDelimiter(sample: string, final: boolean): CsvDelimiter {
  const cut = final ? sample : sample.slice(0, sample.lastIndexOf('\n') + 1);
  try {
    return parseCsv(cut || sample, { delimiter: 'auto', hasHeader: false })
      .delimiter;
  } catch {
    return ',';
  }
}

function toCell(value: unknown): ImportCell {
  if (value === null || value === undefined) return null;
  if (
    typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'boolean'
  )
    return value;
  return JSON.stringify(value) ?? null;
}

function jsonlReader() {
  let carry = '';
  let line = 0;
  const parse = (text: string, out: DecodedRecord[]) => {
    line++;
    const trimmed = text.endsWith('\r') ? text.slice(0, -1) : text;
    if (!trimmed.trim()) return;
    let value: unknown;
    try {
      value = JSON.parse(trimmed);
    } catch (error) {
      out.push({
        line,
        error: `Invalid JSON: ${error instanceof Error ? error.message : 'syntax error'}`,
      });
      return;
    }
    if (value === null || typeof value !== 'object' || Array.isArray(value)) {
      out.push({ line, error: 'Expected a JSON object.' });
      return;
    }
    out.push({
      line,
      object: Object.fromEntries(
        Object.entries(value)
          .filter(([key]) => !isDangerousGridKey(key))
          .map(([key, entry]) => [key, toCell(entry)]),
      ),
    });
  };
  return (text: string, final: boolean): DecodedRecord[] => {
    const out: DecodedRecord[] = [];
    const source = carry + text;
    let start = 0;
    for (
      let end = source.indexOf('\n', start);
      end !== -1;
      end = source.indexOf('\n', start)
    ) {
      parse(source.slice(start, end), out);
      start = end + 1;
    }
    carry = source.slice(start);
    if (final && carry) {
      parse(carry, out);
      carry = '';
    }
    return out;
  };
}

/** Creates the chunk decoder for a streaming import. */
export function createStreamDecoder(spec: StreamDecoderSpec): StreamDecoder {
  const decoder = new TextDecoder(spec.encoding ?? 'utf-8');
  if (spec.format === 'jsonl') {
    const read = jsonlReader();
    return {
      delimiter: undefined,
      push: (bytes) => read(decoder.decode(bytes, { stream: true }), false),
      end: () => read(decoder.decode(), true),
    };
  }
  if (spec.format !== 'csv')
    throw new RangeError(
      `Unsupported streaming import format "${(spec as { format: string }).format}".`,
    );
  let delimiter =
    spec.delimiter && spec.delimiter !== 'auto' ? spec.delimiter : undefined;
  let read = delimiter ? csvRecordReader(delimiter) : undefined;
  let pending = '';
  const feed = (text: string, final: boolean): DecodedRecord[] => {
    if (!read) {
      pending += text;
      if (pending.length < sniffBytes && !final) return [];
      delimiter = sniffDelimiter(pending, final);
      read = csvRecordReader(delimiter);
      const buffered = pending;
      pending = '';
      return read(buffered, final);
    }
    return read(text, final);
  };
  return {
    get delimiter() {
      return delimiter;
    },
    push: (bytes) => feed(decoder.decode(bytes, { stream: true }), false),
    end: () => feed(decoder.decode(), true),
  };
}
