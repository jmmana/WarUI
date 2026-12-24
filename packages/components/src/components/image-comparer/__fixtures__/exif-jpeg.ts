// A small JPEG with an EXIF block, built in memory.
type Entry = [tag: number, type: number, count: number, value: number[]];

/** Text as null-ended bytes. */
const formatText = (text: string): number[] =>
  [...text, '\0'].map((c) => c.charCodeAt(0));

/** Numbers of two or four bytes in the chosen byte order. */
function formatNumbers(
  values: number[],
  size: 2 | 4,
  little: boolean,
): number[] {
  const view = new DataView(new ArrayBuffer(Math.max(4, values.length * size)));
  values.forEach((value, i) => {
    if (size === 2) view.setUint16(i * size, value, little);
    else view.setUint32(i * size, value, little);
  });
  return [...new Uint8Array(view.buffer)];
}

/** Writes directories of entries; long values go after the directories. */
function createTiffBlock(little: boolean) {
  const tiff = new Uint8Array(600);
  const view = new DataView(tiff.buffer);
  view.setUint16(0, little ? 0x4949 : 0x4d4d);
  view.setUint16(2, 42, little);
  view.setUint32(4, 8, little);
  let spare = 300;
  const setEntries = (at: number, entries: Entry[]) => {
    view.setUint16(at, entries.length, little);
    entries.forEach(([tag, type, count, value], i) => {
      const o = at + 2 + i * 12;
      view.setUint16(o, tag, little);
      view.setUint16(o + 2, type, little);
      view.setUint32(o + 4, count, little);
      if (value.length <= 4) tiff.set(value, o + 8);
      else {
        view.setUint32(o + 8, spare, little);
        tiff.set(value, spare);
        spare += value.length;
      }
    });
  };
  return { tiff, setEntries };
}

/** Main, EXIF and GPS directories of a camera picture. */
function createExifBlock(little: boolean): Uint8Array {
  const { tiff, setEntries } = createTiffBlock(little);
  const short = (n: number) => formatNumbers([n], 2, little);
  const long = (...n: number[]) => formatNumbers(n, 4, little);
  const ascii = (tag: number, s: string): Entry => [
    tag,
    2,
    s.length + 1,
    formatText(s),
  ];
  const degrees = (tag: number, d: number, m: number, s: number): Entry => [
    tag,
    5,
    3,
    long(d, 1, m, 1, s, 1),
  ];
  setEntries(8, [
    ascii(0x010f, 'Acme'),
    ascii(0x0110, 'Model 1'),
    [0x0112, 3, 1, short(6)],
    ascii(0x0132, '2024:01:02 03:04:05'),
    [0x8769, 4, 1, long(120)],
    [0x8825, 4, 1, long(180)],
  ]);
  setEntries(120, [
    [0xa002, 3, 1, short(640)],
    [0xa003, 4, 1, long(480)],
  ]);
  setEntries(180, [
    ascii(1, 'S'),
    degrees(2, 6, 30, 0),
    ascii(3, 'W'),
    degrees(4, 75, 15, 36),
  ]);
  return tiff;
}

/** A JPEG whose APP1 segment holds the EXIF block. */
export function createExifJpeg(little: boolean): ArrayBuffer {
  const tiff = createExifBlock(little);
  const size = tiff.length + 8;
  return new Uint8Array([
    ...[0xff, 0xd8, 0xff, 0xe0, 0, 4, 0, 0, 0xff, 0xe1],
    size >> 8,
    size & 255,
    ...formatText('Exif'),
    0,
    ...tiff,
  ]).buffer;
}
