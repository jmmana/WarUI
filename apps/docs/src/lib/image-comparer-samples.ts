/** Sample pictures for the WarImageComparer examples: real JPEG files with EXIF, and generated tiles. */

const u16 = (out: number[], v: number) => out.push(v & 255, v >> 8);
const u32 = (out: number[], v: number) =>
  out.push(v & 255, (v >> 8) & 255, (v >> 16) & 255, v >>> 24);

/** An EXIF APP1 segment (little endian) with make, model, orientation and optional GPS. */
export function exifSegment(opts: {
  orientation?: number;
  make?: string;
  model?: string;
  lat?: number;
  lon?: number;
}): Uint8Array {
  const strings: number[] = [];
  const entries: [number, number, number, number][] = [];
  const stringAt = (text: string) => {
    const at = strings.length;
    for (const c of text) strings.push(c.charCodeAt(0));
    strings.push(0);
    return { at, count: text.length + 1 };
  };
  const pending: { tag: number; text: string }[] = [];
  if (opts.make) pending.push({ tag: 0x010f, text: opts.make });
  if (opts.model) pending.push({ tag: 0x0110, text: opts.model });
  const hasGps = opts.lat !== undefined && opts.lon !== undefined;
  const count = pending.length + (opts.orientation ? 1 : 0) + (hasGps ? 1 : 0);
  const ifd0 = 8;
  const ifd0Size = 2 + count * 12 + 4;
  const stringBase = ifd0 + ifd0Size;
  for (const p of pending) {
    // Up to four bytes live inside the entry itself, longer text follows the table.
    if (p.text.length + 1 <= 4) {
      let packed = 0;
      for (let i = 0; i < p.text.length; i++)
        packed |= p.text.charCodeAt(i) << (8 * i);
      entries.push([p.tag, 2, p.text.length + 1, packed >>> 0]);
    } else {
      const { at, count: n } = stringAt(p.text);
      entries.push([p.tag, 2, n, stringBase + at]);
    }
  }
  if (opts.orientation) entries.push([0x0112, 3, 1, opts.orientation]);
  const gpsBase = stringBase + strings.length;
  if (hasGps) entries.push([0x8825, 4, 1, gpsBase + (gpsBase % 2)]);
  const t: number[] = [0x49, 0x49];
  u16(t, 42);
  u32(t, ifd0);
  u16(t, entries.length);
  for (const [tag, type, n, value] of entries) {
    u16(t, tag);
    u16(t, type);
    u32(t, n);
    u32(t, value);
  }
  u32(t, 0);
  t.push(...strings);
  if (hasGps) {
    while (t.length % 2) t.push(0);
    const at = t.length;
    const deg = (v: number): [number, number][] => {
      const a = Math.abs(v);
      const d = Math.floor(a);
      const m = Math.floor((a - d) * 60);
      return [
        [d, 1],
        [m, 1],
        [Math.round(((a - d) * 60 - m) * 6000), 100],
      ];
    };
    u16(t, 4);
    const data = at + 2 + 4 * 12 + 4;
    const ref = (tag: number, c: string) => {
      u16(t, tag);
      u16(t, 2);
      u32(t, 2);
      t.push(c.charCodeAt(0), 0, 0, 0);
    };
    ref(1, opts.lat! < 0 ? 'S' : 'N');
    u16(t, 2);
    u16(t, 5);
    u32(t, 3);
    u32(t, data);
    ref(3, opts.lon! < 0 ? 'W' : 'E');
    u16(t, 4);
    u16(t, 5);
    u32(t, 3);
    u32(t, data + 24);
    u32(t, 0);
    for (const v of [opts.lat!, opts.lon!])
      for (const [n, d] of deg(v)) {
        u32(t, n);
        u32(t, d);
      }
  }
  const size = t.length + 8;
  return new Uint8Array([
    0xff,
    0xe1,
    size >> 8,
    size & 255,
    0x45,
    0x78,
    0x69,
    0x66,
    0,
    0,
    ...t,
  ]);
}

/** Puts an EXIF segment right after the start of a JPEG. */
export function withExif(jpeg: Uint8Array, segment: Uint8Array): Uint8Array {
  const out = new Uint8Array(jpeg.length + segment.length);
  out.set(jpeg.subarray(0, 2), 0);
  out.set(segment, 2);
  out.set(jpeg.subarray(2), 2 + segment.length);
  return out;
}

/** A JPEG drawn in the browser, as a blob URL, with the given EXIF. */
export async function sampleJpeg(
  doc: Document,
  label: string,
  color: string,
  exif: Parameters<typeof exifSegment>[0] = {},
): Promise<string> {
  const canvas = doc.createElement('canvas');
  canvas.width = 240;
  canvas.height = 160;
  const context = canvas.getContext('2d');
  if (!context) return '';
  context.fillStyle = color;
  context.fillRect(0, 0, 240, 160);
  context.fillStyle = '#fff';
  context.fillRect(0, 0, 240, 36);
  context.fillStyle = '#000';
  context.font = 'bold 24px sans-serif';
  context.fillText(`TOP ${label}`, 10, 26);
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/jpeg', 0.9),
  );
  if (!blob) return '';
  const bytes = new Uint8Array(await blob.arrayBuffer());
  const marked = withExif(bytes, exifSegment(exif));
  return URL.createObjectURL(
    new Blob([marked as BlobPart], { type: 'image/jpeg' }),
  );
}

/** A generated tile: a grid cell labelled with its level and address. */
export function tileUrl(
  level: number,
  x: number,
  y: number,
  size = 256,
): string {
  const hue = (level * 60 + x * 17 + y * 29) % 360;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" fill="hsl(${hue} 60% 75%)"/><rect width="${size}" height="${size}" fill="none" stroke="#333"/><text x="8" y="22" font-size="16" font-family="sans-serif">L${level} ${x},${y}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export const gigapixelSource = {
  width: 16384,
  height: 8192,
  tileSize: 256,
  url: (level: number, x: number, y: number) => tileUrl(level, x, y),
};

/** A scene of blocks on a ground; `moveBlock` moves one block, `extra` adds one, `drop` removes one. */
export function blocksPicture(
  opts: {
    shiftX?: number;
    scale?: number;
    moveBlock?: boolean;
    extra?: boolean;
    drop?: boolean;
    tone?: number;
  } = {},
): string {
  const {
    shiftX = 0,
    scale = 1,
    moveBlock = false,
    extra = false,
    drop = false,
    tone = 0,
  } = opts;
  const rect = (x: number, y: number, w: number, h: number, l: number) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="hsl(210 40% ${Math.min(95, l + tone)}%)"/>`;
  const parts = [
    rect(20, 15, 50, 35, 85),
    moveBlock ? rect(90, 70, 40, 30, 60) : rect(100, 20, 40, 30, 60),
    ...(drop ? [] : [rect(30, 75, 35, 25, 35)]),
    ...(extra ? [rect(140, 95, 16, 16, 70)] : []),
  ];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200" viewBox="0 0 160 120"><rect width="160" height="120" fill="hsl(210 20% ${15 + tone}%)"/><g transform="translate(${shiftX} 0) translate(80 60) scale(${scale}) translate(-80 -60)">${parts.join('')}</g></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
