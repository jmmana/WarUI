/**
 * GRID-A20-F46: Apache Arrow IPC stream import and export.
 * Supports int32, int64, float64, utf8, bool, date32 and timestamp(ms) with null bitmaps.
 * Compressed batches (lz4, zstd), dictionaries, decimals and nested types are reported, not guessed.
 */
export type ArrowType =
  'int32' | 'int64' | 'float64' | 'utf8' | 'bool' | 'date32' | 'timestamp';

export interface ArrowColumn {
  readonly name: string;
  readonly type: ArrowType;
  readonly nullable?: boolean;
}

export interface ArrowTable {
  readonly columns: readonly ArrowColumn[];
  readonly rows: readonly Record<string, unknown>[];
  /** Types the file used that were not read. Their columns are skipped. */
  readonly unsupported: readonly {
    readonly name: string;
    readonly reason: string;
  }[];
}

export class ArrowError extends Error {
  constructor(
    readonly code: 'invalid' | 'compression' | 'unsupported',
    message: string,
  ) {
    super(message);
    this.name = 'ArrowError';
  }
}

// ------------------------------------------------------------ flatbuffer writer (forward layout)

type FbValue =
  | { k: 'u8' | 'bool'; v: number }
  | { k: 'i16'; v: number }
  | { k: 'i32'; v: number }
  | { k: 'i64'; v: number }
  | { k: 'ref'; v: FbNode };
interface FbNode {
  kind: 'table' | 'string' | 'vector';
  fields?: Map<number, FbValue>;
  text?: string;
  items?: FbNode[];
  structs?: number[][];
  at: number;
}

const table = (fields: Record<number, FbValue>): FbNode => ({
  kind: 'table',
  fields: new Map(Object.entries(fields).map(([k, v]) => [Number(k), v])),
  at: -1,
});
const str = (text: string): FbNode => ({ kind: 'string', text, at: -1 });
const vec = (items: FbNode[]): FbNode => ({ kind: 'vector', items, at: -1 });
const structVec = (structs: number[][]): FbNode => ({
  kind: 'vector',
  structs,
  at: -1,
});

const size = (v: FbValue) =>
  v.k === 'u8' || v.k === 'bool'
    ? 1
    : v.k === 'i16'
      ? 2
      : v.k === 'i64'
        ? 8
        : 4;

function serialize(root: FbNode): Uint8Array {
  const out: number[] = [];
  const patches: { at: number; target: FbNode }[] = [];
  const align = (n: number) => {
    while (out.length % n) out.push(0);
  };
  const put = (value: number, bytes: number) => {
    for (let i = 0; i < bytes; i++)
      out.push(Number((BigInt(value) >> BigInt(8 * i)) & 0xffn));
  };
  const queue: FbNode[] = [root];
  out.push(0, 0, 0, 0);
  patches.push({ at: 0, target: root });
  for (let q = 0; q < queue.length; q++) {
    const node = queue[q]!;
    align(8);
    if (node.kind === 'string') {
      node.at = out.length;
      const bytes = new TextEncoder().encode(node.text);
      put(bytes.length, 4);
      out.push(...bytes, 0);
    } else if (node.kind === 'vector') {
      if (node.structs) while ((out.length + 4) % 8) out.push(0);
      node.at = out.length;
      if (node.structs) {
        put(node.structs.length, 4);
        for (const s of node.structs) for (const n of s) put(n, 8);
      } else {
        put(node.items!.length, 4);
        node.items!.forEach((item) => {
          patches.push({ at: out.length, target: item });
          queue.push(item);
          put(0, 4);
        });
      }
    } else {
      // vtable first (so the table's soffset is positive), then the table.
      const ids = [...node.fields!.keys()].sort((a, b) => a - b);
      const slots = ids.length ? ids.at(-1)! + 1 : 0;
      const vtableAt = out.length;
      const offsets: number[] = Array<number>(slots).fill(0);
      let cursor = 4;
      const layout: { id: number; offset: number }[] = [];
      for (const id of [...ids].sort(
        (a, b) =>
          size(node.fields!.get(b)!) - size(node.fields!.get(a)!) || a - b,
      )) {
        const v = node.fields!.get(id)!;
        cursor = Math.ceil(cursor / size(v)) * size(v);
        layout.push({ id, offset: cursor });
        offsets[id] = cursor;
        cursor += size(v);
      }
      const tableSize = Math.ceil(cursor / 4) * 4;
      put(4 + slots * 2, 2);
      put(tableSize, 2);
      offsets.forEach((o) => put(o, 2));
      align(4);
      // The table must start so its fields are naturally aligned; pad until start % 8 === 0 .
      while (out.length % 8 !== 0) out.push(0);
      node.at = out.length;
      put(node.at - vtableAt, 4);
      const body = new Array<number>(tableSize - 4).fill(0);
      out.push(...body);
      for (const { id, offset } of layout) {
        const v = node.fields!.get(id)!;
        const at = node.at + offset;
        if (v.k === 'ref') {
          patches.push({ at, target: v.v });
          queue.push(v.v);
        } else {
          const bytes = size(v);
          for (let i = 0; i < bytes; i++)
            out[at + i] = Number((BigInt(v.v) >> BigInt(8 * i)) & 0xffn);
        }
      }
    }
  }
  align(8);
  for (const { at, target } of patches) {
    const d = target.at - at;
    for (let i = 0; i < 4; i++) out[at + i] = (d >> (8 * i)) & 255;
  }
  return Uint8Array.from(out);
}

// ------------------------------------------------------------ flatbuffer reader

class Fb {
  readonly view: DataView;
  constructor(readonly bytes: Uint8Array) {
    this.view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  }
  root() {
    return this.view.getUint32(0, true);
  }
  field(table: number, id: number): number {
    const vtable = table - this.view.getInt32(table, true);
    const vsize = this.view.getUint16(vtable, true);
    if (4 + id * 2 >= vsize) return 0;
    const o = this.view.getUint16(vtable + 4 + id * 2, true);
    return o ? table + o : 0;
  }
  i16(t: number, id: number, d = 0) {
    const f = this.field(t, id);
    return f ? this.view.getInt16(f, true) : d;
  }
  u8(t: number, id: number, d = 0) {
    const f = this.field(t, id);
    return f ? this.view.getUint8(f) : d;
  }
  i32(t: number, id: number, d = 0) {
    const f = this.field(t, id);
    return f ? this.view.getInt32(f, true) : d;
  }
  i64(t: number, id: number, d = 0) {
    const f = this.field(t, id);
    return f ? Number(this.view.getBigInt64(f, true)) : d;
  }
  ref(t: number, id: number) {
    const f = this.field(t, id);
    return f ? f + this.view.getUint32(f, true) : 0;
  }
  string(t: number, id: number) {
    const p = this.ref(t, id);
    return p
      ? new TextDecoder().decode(
          this.bytes.subarray(p + 4, p + 4 + this.view.getUint32(p, true)),
        )
      : '';
  }
  vector(t: number, id: number) {
    const p = this.ref(t, id);
    return p
      ? { length: this.view.getUint32(p, true), start: p + 4 }
      : { length: 0, start: 0 };
  }
  elementTable(start: number, i: number) {
    const at = start + i * 4;
    return at + this.view.getUint32(at, true);
  }
}

// ------------------------------------------------------------ schema pieces

const TYPE_ID: Record<ArrowType, number> = {
  int32: 2,
  int64: 2,
  float64: 3,
  utf8: 5,
  bool: 6,
  date32: 8,
  timestamp: 10,
};

function typeTable(type: ArrowType): FbNode {
  if (type === 'int32')
    return table({ 0: { k: 'i32', v: 32 }, 1: { k: 'bool', v: 1 } });
  if (type === 'int64')
    return table({ 0: { k: 'i32', v: 64 }, 1: { k: 'bool', v: 1 } });
  if (type === 'float64') return table({ 0: { k: 'i16', v: 2 } });
  if (type === 'date32') return table({ 0: { k: 'i16', v: 0 } });
  if (type === 'timestamp') return table({ 0: { k: 'i16', v: 1 } });
  return table({});
}

const message = (
  headerType: number,
  header: FbNode,
  bodyLength: number,
): FbNode =>
  table({
    0: { k: 'i16', v: 4 },
    1: { k: 'u8', v: headerType },
    2: { k: 'ref', v: header },
    3: { k: 'i64', v: bodyLength },
  });

const pad8 = (n: number) => (n + 7) & ~7;

function frame(metadata: Uint8Array, body: Uint8Array): Uint8Array {
  const metaLength = pad8(metadata.length + 8) - 8;
  const out = new Uint8Array(8 + metaLength + body.length);
  const view = new DataView(out.buffer);
  view.setUint32(0, 0xffffffff, true);
  view.setInt32(4, metaLength, true);
  out.set(metadata, 8);
  out.set(body, 8 + metaLength);
  return out;
}

// ------------------------------------------------------------ export

export interface ArrowExportOptions {
  readonly columns: readonly (string | ArrowColumn)[];
  readonly rows: readonly Record<string, unknown>[];
  readonly compression?: 'lz4_frame' | 'zstd' | undefined;
  /** Rows per record batch. Default 65536. */
  readonly batchSize?: number;
}

export function inferArrowType(values: readonly unknown[]): ArrowType {
  const first = values.find((v) => v !== null && v !== undefined);
  if (typeof first === 'boolean') return 'bool';
  if (first instanceof Date) return 'timestamp';
  if (typeof first === 'bigint') return 'int64';
  if (typeof first === 'number')
    return values.every(
      (v) =>
        v === null ||
        v === undefined ||
        (Number.isInteger(v) && Math.abs(v as number) < 2 ** 31),
    )
      ? 'int32'
      : 'float64';
  return 'utf8';
}

export function exportArrow(options: ArrowExportOptions): Uint8Array {
  if (options.compression)
    throw new ArrowError(
      'compression',
      `${options.compression} compression needs a codec that is not bundled; write uncompressed and compress the file.`,
    );
  const columns: ArrowColumn[] = options.columns.map((c) =>
    typeof c === 'string'
      ? {
          name: c,
          type: inferArrowType(options.rows.map((r) => r[c])),
          nullable: true,
        }
      : { nullable: true, ...c },
  );
  const fields = columns.map((c) =>
    table({
      0: { k: 'ref', v: str(c.name) },
      1: { k: 'bool', v: c.nullable === false ? 0 : 1 },
      2: { k: 'u8', v: TYPE_ID[c.type] },
      3: { k: 'ref', v: typeTable(c.type) },
    }),
  );
  const schema = table({
    0: { k: 'i16', v: 0 },
    1: { k: 'ref', v: vec(fields) },
  });
  const chunks: Uint8Array[] = [
    frame(serialize(message(1, schema, 0)), new Uint8Array(0)),
  ];
  const batch = Math.max(1, options.batchSize ?? 65536);
  for (
    let start = 0;
    start < Math.max(1, options.rows.length) && options.rows.length > 0;
    start += batch
  ) {
    const rows = options.rows.slice(start, start + batch);
    const buffers: Uint8Array[] = [];
    const nodes: number[][] = [];
    for (const column of columns) {
      const values = rows.map((r) => r[column.name]);
      const nulls = values.filter((v) => v === null || v === undefined).length;
      nodes.push([rows.length, nulls]);
      const validity = new Uint8Array((rows.length + 7) >> 3);
      values.forEach((v, i) => {
        if (v !== null && v !== undefined) validity[i >> 3]! |= 1 << (i & 7);
      });
      buffers.push(nulls ? validity : new Uint8Array(0));
      const present = (v: unknown) => v !== null && v !== undefined;
      if (column.type === 'utf8') {
        const encoded = values.map((v) =>
          present(v)
            ? new TextEncoder().encode(String(v as string))
            : new Uint8Array(0),
        );
        const offsets = new Int32Array(rows.length + 1);
        encoded.forEach((e, i) => (offsets[i + 1] = offsets[i]! + e.length));
        const data = new Uint8Array(offsets[rows.length]!);
        encoded.forEach((e, i) => data.set(e, offsets[i]));
        buffers.push(new Uint8Array(offsets.buffer), data);
      } else if (column.type === 'bool') {
        const data = new Uint8Array((rows.length + 7) >> 3);
        values.forEach((v, i) => {
          if (v === true) data[i >> 3]! |= 1 << (i & 7);
        });
        buffers.push(data);
      } else {
        const width =
          column.type === 'int32' || column.type === 'date32' ? 4 : 8;
        const data = new Uint8Array(rows.length * width);
        const view = new DataView(data.buffer);
        values.forEach((v, i) => {
          if (!present(v)) return;
          if (column.type === 'int32') view.setInt32(i * 4, Number(v), true);
          else if (column.type === 'date32')
            view.setInt32(
              i * 4,
              v instanceof Date
                ? Math.floor(v.getTime() / 86400000)
                : Number(v),
              true,
            );
          else if (column.type === 'int64')
            view.setBigInt64(i * 8, BigInt(v as number | bigint), true);
          else if (column.type === 'timestamp')
            view.setBigInt64(
              i * 8,
              BigInt(v instanceof Date ? v.getTime() : Number(v)),
              true,
            );
          else view.setFloat64(i * 8, Number(v), true);
        });
        buffers.push(data);
      }
    }
    const descriptors: number[][] = [];
    let offset = 0;
    for (const b of buffers) {
      descriptors.push([offset, b.length]);
      offset += pad8(b.length);
    }
    const body = new Uint8Array(offset);
    let at = 0;
    for (const b of buffers) {
      body.set(b, at);
      at += pad8(b.length);
    }
    const record = table({
      0: { k: 'i64', v: rows.length },
      1: { k: 'ref', v: structVec(nodes) },
      2: { k: 'ref', v: structVec(descriptors) },
    });
    chunks.push(frame(serialize(message(3, record, body.length)), body));
  }
  chunks.push(Uint8Array.from([0xff, 0xff, 0xff, 0xff, 0, 0, 0, 0]));
  const out = new Uint8Array(chunks.reduce((n, c) => n + c.length, 0));
  let at = 0;
  for (const c of chunks) {
    out.set(c, at);
    at += c.length;
  }
  return out;
}

// ------------------------------------------------------------ import

export interface ArrowImportOptions {
  /** Only these columns are materialised. */
  readonly columns?: readonly string[];
}

export function importArrow(
  buffer: Uint8Array,
  options: ArrowImportOptions = {},
): ArrowTable {
  let pos = 0;
  const view = new DataView(
    buffer.buffer,
    buffer.byteOffset,
    buffer.byteLength,
  );
  let columns: (ArrowColumn | null)[] = [];
  const unsupported: { name: string; reason: string }[] = [];
  const rows: Record<string, unknown>[] = [];
  while (pos + 8 <= buffer.length) {
    if (view.getUint32(pos, true) !== 0xffffffff)
      throw new ArrowError('invalid', 'Not an Arrow IPC stream.');
    const metaLength = view.getInt32(pos + 4, true);
    if (metaLength === 0) break;
    const meta = new Fb(buffer.subarray(pos + 8, pos + 8 + metaLength));
    const root = meta.root();
    const headerType = meta.u8(root, 1);
    const header = meta.ref(root, 2);
    const bodyLength = meta.i64(root, 3);
    const bodyAt = pos + 8 + metaLength;
    if (headerType === 1) {
      const list = meta.vector(header, 1);
      columns = [];
      for (let i = 0; i < list.length; i++) {
        const f = meta.elementTable(list.start, i);
        const name = meta.string(f, 0);
        const typeId = meta.u8(f, 2);
        const t = meta.ref(f, 3);
        const nullable = meta.u8(f, 1) !== 0;
        let type: ArrowType | null = null;
        if (typeId === 2)
          type =
            meta.i32(t, 0) === 32
              ? 'int32'
              : meta.i32(t, 0) === 64
                ? 'int64'
                : null;
        else if (typeId === 3) type = meta.i16(t, 0) === 2 ? 'float64' : null;
        else if (typeId === 5) type = 'utf8';
        else if (typeId === 6) type = 'bool';
        else if (typeId === 8) type = meta.i16(t, 0) === 0 ? 'date32' : null;
        else if (typeId === 10)
          type = meta.i16(t, 0) === 1 ? 'timestamp' : null;
        if (type === null) {
          unsupported.push({ name, reason: `type ${typeId} is not supported` });
          columns.push(null);
        } else columns.push({ name, type, nullable });
      }
    } else if (headerType === 3) {
      if (meta.ref(header, 3))
        throw new ArrowError(
          'compression',
          'Compressed record batches need a codec that is not bundled.',
        );
      const length = meta.i64(header, 0);
      const bufs = meta.vector(header, 2);
      const body = buffer.subarray(bodyAt, bodyAt + bodyLength);
      const bview = new DataView(body.buffer, body.byteOffset, body.byteLength);
      const slot = (i: number) => {
        const at = bufs.start + i * 16;
        const dv = meta.view;
        return body.subarray(
          Number(dv.getBigInt64(at, true)),
          Number(dv.getBigInt64(at, true)) +
            Number(dv.getBigInt64(at + 8, true)),
        );
      };
      const batchRows: Record<string, unknown>[] = Array.from(
        { length },
        () => ({}),
      );
      let b = 0;
      const wanted = options.columns ? new Set(options.columns) : null;
      for (const column of columns) {
        if (column === null) {
          b += 2;
          continue;
        }
        const validity = slot(b++);
        const valid = (i: number) =>
          validity.length === 0 || ((validity[i >> 3]! >> (i & 7)) & 1) === 1;
        const keep = !wanted || wanted.has(column.name);
        if (column.type === 'utf8') {
          const offsetsBuf = slot(b++);
          const data = slot(b++);
          if (!keep) continue;
          const o = new DataView(
            offsetsBuf.buffer,
            offsetsBuf.byteOffset,
            offsetsBuf.byteLength,
          );
          for (let i = 0; i < length; i++)
            batchRows[i]![column.name] = valid(i)
              ? new TextDecoder().decode(
                  data.subarray(
                    o.getInt32(i * 4, true),
                    o.getInt32(i * 4 + 4, true),
                  ),
                )
              : null;
        } else {
          const data = slot(b++);
          if (!keep) continue;
          const d = new DataView(data.buffer, data.byteOffset, data.byteLength);
          for (let i = 0; i < length; i++) {
            let v: unknown = null;
            if (valid(i)) {
              if (column.type === 'bool')
                v = ((data[i >> 3]! >> (i & 7)) & 1) === 1;
              else if (column.type === 'int32') v = d.getInt32(i * 4, true);
              else if (column.type === 'date32')
                v = new Date(d.getInt32(i * 4, true) * 86400000);
              else if (column.type === 'int64')
                v = Number(d.getBigInt64(i * 8, true));
              else if (column.type === 'timestamp')
                v = new Date(Number(d.getBigInt64(i * 8, true)));
              else v = d.getFloat64(i * 8, true);
            }
            batchRows[i]![column.name] = v;
          }
        }
      }
      void bview;
      rows.push(...batchRows);
    } else
      throw new ArrowError(
        'unsupported',
        'Dictionary batches are not supported.',
      );
    pos = bodyAt + bodyLength;
  }
  return {
    columns: columns.filter(
      (c): c is ArrowColumn =>
        c !== null && (!options.columns || options.columns.includes(c.name)),
    ),
    rows,
    unsupported,
  };
}
