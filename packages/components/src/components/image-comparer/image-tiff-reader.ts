export interface TiffReader {
  u16: (offset: number) => number;
  u32: (offset: number) => number;
  text: (offset: number, count: number) => string;
  rational: (offset: number, index: number) => number;
  entries: (ifd: number) => { tag: number; type: number; count: number; o: number }[];
}

/** Creates a reader for the values of a TIFF block, in its byte order. */
export function createTiffReader(view: DataView, base: number): TiffReader {
  const little = view.getUint16(base) === 0x4949;
  const u16 = (o: number) => view.getUint16(base + o, little);
  const u32 = (o: number) => view.getUint32(base + o, little);
  const text = (o: number, count: number) => {
    const start = count > 4 ? u32(o + 8) : o + 8;
    let s = '';
    for (let i = 0; i < count - 1; i++)
      s += String.fromCharCode(view.getUint8(base + start + i));
    return s.trim();
  };
  const rational = (offset: number, i: number) =>
    u32(offset + i * 8) / (u32(offset + i * 8 + 4) || 1);
  const entries = (ifd: number) =>
    Array.from({ length: u16(ifd) }, (_, i) => {
      const o = ifd + 2 + i * 12;
      return { tag: u16(o), type: u16(o + 2), count: u32(o + 4), o };
    });
  return { u16, u32, text, rational, entries };
}

/** Reads the GPS block into a `lat, lon` text, or an empty value when invalid. */
export function readGpsLocation(
  view: DataView,
  base: number,
  reader: TiffReader,
  gps: number,
): string | undefined {
  const { u32, text, rational, entries } = reader;
  const g: Record<number, string | number[]> = {};
  for (const e of entries(gps)) {
    if (e.tag === 1 || e.tag === 3)
      g[e.tag] =
        text(e.o, 2).slice(0, 1) ||
        String.fromCharCode(view.getUint8(base + e.o + 8));
    else if (e.tag === 2 || e.tag === 4) {
      const at = u32(e.o + 8);
      g[e.tag] = [0, 1, 2].map((i) => rational(at, i));
    }
  }
  const deg = (v: number[] | string | undefined) =>
    Array.isArray(v) ? v[0]! + v[1]! / 60 + v[2]! / 3600 : NaN;
  const lat = deg(g[2]) * (g[1] === 'S' ? -1 : 1);
  const lon = deg(g[4]) * (g[3] === 'W' ? -1 : 1);
  if (Number.isFinite(lat) && Number.isFinite(lon))
    return `${lat.toFixed(5)}, ${lon.toFixed(5)}`;
  return undefined;
}
