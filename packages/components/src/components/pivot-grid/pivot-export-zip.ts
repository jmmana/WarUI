import { crc32 } from '../../base/crc32.js';
import { formatUtf8Bytes } from './pivot-export-names.js';

const formatUint16 = (n: number) => [n & 255, (n >>> 8) & 255];
const formatUint32 = (n: number) => [
  n & 255,
  (n >>> 8) & 255,
  (n >>> 16) & 255,
  (n >>> 24) & 255,
];

/** Local file header and central directory record of one stored entry. */
function createZipEntry(
  f: { name: string; data: Uint8Array },
  offset: number,
): { head: number[]; central: number[] } {
  const name = [...formatUtf8Bytes(f.name)];
  const crc = crc32(f.data);
  const head = [
    ...formatUint32(0x04034b50),
    ...formatUint16(20),
    ...formatUint16(0x0800),
    ...formatUint16(0),
    ...formatUint16(0),
    ...formatUint16(0x21),
    ...formatUint32(crc),
    ...formatUint32(f.data.length),
    ...formatUint32(f.data.length),
    ...formatUint16(name.length),
    ...formatUint16(0),
    ...name,
  ];
  const central = [
    ...formatUint32(0x02014b50),
    ...formatUint16(20),
    ...formatUint16(20),
    ...formatUint16(0x0800),
    ...formatUint16(0),
    ...formatUint16(0),
    ...formatUint16(0x21),
    ...formatUint32(crc),
    ...formatUint32(f.data.length),
    ...formatUint32(f.data.length),
    ...formatUint16(name.length),
    ...formatUint16(0),
    ...formatUint16(0),
    ...formatUint16(0),
    ...formatUint16(0),
    ...formatUint32(0),
    ...formatUint32(offset),
    ...name,
  ];
  return { head, central };
}

/** A ZIP archive with stored entries (no compression). */
export function createZip(
  files: readonly { name: string; data: Uint8Array }[],
): Uint8Array {
  const parts: number[][] = [];
  const central: number[][] = [];
  const body: Uint8Array[] = [];
  let offset = 0;
  for (const f of files) {
    const entry = createZipEntry(f, offset);
    parts.push(entry.head);
    body.push(f.data);
    central.push(entry.central);
    offset += entry.head.length + f.data.length;
  }
  const dir = central.flat();
  const end = [
    ...formatUint32(0x06054b50),
    ...formatUint16(0),
    ...formatUint16(0),
    ...formatUint16(files.length),
    ...formatUint16(files.length),
    ...formatUint32(dir.length),
    ...formatUint32(offset),
    ...formatUint16(0),
  ];
  const out = new Uint8Array(offset + dir.length + end.length);
  let p = 0;
  parts.forEach((h, i) => {
    out.set(h, p);
    p += h.length;
    const d = body[i] as Uint8Array;
    out.set(d, p);
    p += d.length;
  });
  out.set(dir, p);
  out.set(end, p + dir.length);
  return out;
}
