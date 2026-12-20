import { crc32 } from '../../base/crc32.js';
import { utf8 } from './pivot-export-names.js';

const u16 = (n: number) => [n & 255, (n >>> 8) & 255];
const u32 = (n: number) => [
  n & 255,
  (n >>> 8) & 255,
  (n >>> 16) & 255,
  (n >>> 24) & 255,
];

/** Local file header and central directory record of one stored entry. */
function zipEntry(
  f: { name: string; data: Uint8Array },
  offset: number,
): { head: number[]; central: number[] } {
  const name = [...utf8(f.name)];
  const crc = crc32(f.data);
  const head = [
    ...u32(0x04034b50),
    ...u16(20),
    ...u16(0x0800),
    ...u16(0),
    ...u16(0),
    ...u16(0x21),
    ...u32(crc),
    ...u32(f.data.length),
    ...u32(f.data.length),
    ...u16(name.length),
    ...u16(0),
    ...name,
  ];
  const central = [
    ...u32(0x02014b50),
    ...u16(20),
    ...u16(20),
    ...u16(0x0800),
    ...u16(0),
    ...u16(0),
    ...u16(0x21),
    ...u32(crc),
    ...u32(f.data.length),
    ...u32(f.data.length),
    ...u16(name.length),
    ...u16(0),
    ...u16(0),
    ...u16(0),
    ...u16(0),
    ...u32(0),
    ...u32(offset),
    ...name,
  ];
  return { head, central };
}

/** A ZIP archive with stored entries (no compression). */
export function zip(
  files: readonly { name: string; data: Uint8Array }[],
): Uint8Array {
  const parts: number[][] = [];
  const central: number[][] = [];
  const body: Uint8Array[] = [];
  let offset = 0;
  for (const f of files) {
    const entry = zipEntry(f, offset);
    parts.push(entry.head);
    body.push(f.data);
    central.push(entry.central);
    offset += entry.head.length + f.data.length;
  }
  const dir = central.flat();
  const end = [
    ...u32(0x06054b50),
    ...u16(0),
    ...u16(0),
    ...u16(files.length),
    ...u16(files.length),
    ...u32(dir.length),
    ...u32(offset),
    ...u16(0),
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
