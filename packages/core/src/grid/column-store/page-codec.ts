export type ColumnStoreType = 'f64' | 'i32' | 'text';
export interface ColumnStoreColumn {
  readonly id: string;
  readonly type: ColumnStoreType;
}
export type ColumnStoreErrorCode =
  | 'quota'
  | 'write-failed'
  | 'read-failed'
  | 'corrupt-page'
  | 'corrupt-manifest'
  | 'persistence-unavailable'
  | 'closed'
  | 'invalid-option';

export class ColumnStoreError extends Error {
  override name = 'ColumnStoreError';
  readonly code: ColumnStoreErrorCode;
  readonly path?: string;
  constructor(
    code: ColumnStoreErrorCode,
    message: string,
    options?: { path?: string; cause?: unknown },
  ) {
    super(
      message,
      options?.cause === undefined ? undefined : { cause: options.cause },
    );
    this.code = code;
    if (options?.path !== undefined) this.path = options.path;
  }
}

export type PageValue = number | string | null;

const align8 = (n: number): number => (n + 7) & ~7;

/** FNV-1a 32-bit checksum. */
export function checksum(bytes: Uint8Array): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < bytes.length; i++) {
    hash ^= bytes[i] as number;
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash >>> 0;
}

export function encodePage(
  type: ColumnStoreType,
  values: readonly PageValue[],
): Uint8Array {
  const rows = values.length;
  const valuesStart = align8(4 + Math.ceil(rows / 8));
  let texts: Uint8Array[] = [];
  let size = valuesStart;
  if (type === 'f64') size += rows * 8;
  else if (type === 'i32') size += rows * 4;
  else {
    const encoder = new TextEncoder();
    texts = values.map((v) => encoder.encode(v === null ? '' : String(v)));
    size += (rows + 1) * 4 + texts.reduce((n, t) => n + t.length, 0);
  }
  const bytes = new Uint8Array(size);
  const view = new DataView(bytes.buffer);
  view.setUint32(0, rows, true);
  let offset = 0;
  if (type === 'text') view.setUint32(valuesStart, 0, true);
  for (let i = 0; i < rows; i++) {
    const v = values[i] as PageValue;
    if (v !== null)
      bytes[4 + (i >> 3)] = (bytes[4 + (i >> 3)] as number) | (1 << (i & 7));
    if (type === 'f64')
      view.setFloat64(
        valuesStart + i * 8,
        v === null ? 0 : (v as number),
        true,
      );
    else if (type === 'i32')
      view.setInt32(valuesStart + i * 4, v === null ? 0 : (v as number), true);
    else {
      const t = texts[i] as Uint8Array;
      bytes.set(t, valuesStart + (rows + 1) * 4 + offset);
      offset += t.length;
      view.setUint32(valuesStart + (i + 1) * 4, offset, true);
    }
  }
  return bytes;
}

export function decodePage(
  type: ColumnStoreType,
  bytes: Uint8Array,
  path: string,
): PageValue[] {
  const bad = (why: string) =>
    new ColumnStoreError('corrupt-page', `Page ${path} is corrupt: ${why}.`, {
      path,
    });
  if (bytes.length < 4) throw bad('too short');
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const rows = view.getUint32(0, true);
  const valuesStart = align8(4 + Math.ceil(rows / 8));
  const need =
    valuesStart +
    (type === 'f64' ? rows * 8 : type === 'i32' ? rows * 4 : (rows + 1) * 4);
  if (bytes.length < need) throw bad('truncated');
  const decoder = new TextDecoder();
  const out: PageValue[] = new Array<PageValue>(rows);
  const textStart = valuesStart + (rows + 1) * 4;
  for (let i = 0; i < rows; i++) {
    const valid = ((bytes[4 + (i >> 3)] as number) >> (i & 7)) & 1;
    if (!valid) out[i] = null;
    else if (type === 'f64')
      out[i] = view.getFloat64(valuesStart + i * 8, true);
    else if (type === 'i32') out[i] = view.getInt32(valuesStart + i * 4, true);
    else {
      const a = view.getUint32(valuesStart + i * 4, true);
      const b = view.getUint32(valuesStart + (i + 1) * 4, true);
      if (a > b || textStart + b > bytes.length) throw bad('bad text offsets');
      out[i] = decoder.decode(bytes.subarray(textStart + a, textStart + b));
    }
  }
  return out;
}
