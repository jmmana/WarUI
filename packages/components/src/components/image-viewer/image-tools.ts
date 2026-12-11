/** Framework-free helpers of `war-image-viewer`: metadata, similarity, editing, slides and tiles. */

export interface WarImageMetadata {
  format?: string;
  bytes?: number;
  width?: number;
  height?: number;
  camera?: string;
  taken?: string;
  orientation?: number;
  /** Latitude and longitude; a private field. */
  location?: string;
}

const types: Record<string, string> = {
  ffd8ff: 'image/jpeg',
  '89504e': 'image/png',
  '474946': 'image/gif',
  '524946': 'image/webp',
};

/** Format from the first bytes, so it does not depend on a file name. */
export function sniffFormat(bytes: Uint8Array): string | undefined {
  const head = [...bytes.slice(0, 3)]
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return types[head];
}

/** Reads the EXIF block of a JPEG. Returns an empty object when there is none or it is damaged. */
export function readExif(buffer: ArrayBuffer): WarImageMetadata {
  const view = new DataView(buffer);
  const out: WarImageMetadata = {};
  try {
    if (view.getUint16(0) !== 0xffd8) return out;
    let at = 2;
    while (at + 4 < view.byteLength) {
      const marker = view.getUint16(at);
      const size = view.getUint16(at + 2);
      if (marker === 0xffe1 && view.getUint32(at + 4) === 0x45786966) {
        parseTiff(view, at + 10, out);
        break;
      }
      if ((marker & 0xff00) !== 0xff00) break;
      at += 2 + size;
    }
  } catch {
    return {};
  }
  return out;
}

function parseTiff(view: DataView, base: number, out: WarImageMetadata): void {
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
  let make = '';
  let model = '';
  let gps = 0;
  let exif = 0;
  for (const e of entries(u32(4))) {
    if (e.tag === 0x010f) make = text(e.o, e.count);
    else if (e.tag === 0x0110) model = text(e.o, e.count);
    else if (e.tag === 0x0112) out.orientation = u16(e.o + 8);
    else if (e.tag === 0x0132) out.taken = text(e.o, e.count);
    else if (e.tag === 0x8825) gps = u32(e.o + 8);
    else if (e.tag === 0x8769) exif = u32(e.o + 8);
  }
  if (make || model) out.camera = [make, model].filter(Boolean).join(' ');
  if (exif)
    for (const e of entries(exif)) {
      if (e.tag === 0xa002)
        out.width = e.type === 3 ? u16(e.o + 8) : u32(e.o + 8);
      if (e.tag === 0xa003)
        out.height = e.type === 3 ? u16(e.o + 8) : u32(e.o + 8);
    }
  if (gps) {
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
      out.location = `${lat.toFixed(5)}, ${lon.toFixed(5)}`;
  }
}

/** Fields that identify a person or a place; hidden before sharing. */
export const privateFields = ['location', 'camera', 'taken'] as const;

/** Keeps the wanted fields, and drops private ones when asked. */
export function pickMetadata(
  meta: WarImageMetadata,
  fields: readonly string[],
  hidePrivate: boolean,
): [string, string][] {
  return Object.entries(meta)
    .filter(
      ([key, value]) =>
        value !== undefined &&
        (!fields.length || fields.includes(key)) &&
        !(hidePrivate && (privateFields as readonly string[]).includes(key)),
    )
    .map(([key, value]) => [key, String(value)]);
}

/** Average hash of an 8x8 grey picture given as RGBA pixels; 64 characters of 0 and 1. */
export function averageHash(rgba: ArrayLike<number>): string {
  const grey: number[] = [];
  for (let i = 0; i < 64; i++)
    grey.push(
      0.299 * rgba[i * 4]! +
        0.587 * rgba[i * 4 + 1]! +
        0.114 * rgba[i * 4 + 2]!,
    );
  const mean = grey.reduce((a, b) => a + b, 0) / 64;
  return grey.map((g) => (g >= mean ? '1' : '0')).join('');
}

export const similarity = (a: string, b: string): number => {
  let same = 0;
  for (let i = 0; i < a.length; i++) if (a[i] === b[i]) same++;
  return same / (a.length || 1);
};

/** Groups indexes whose hashes are at least `threshold` alike (0 to 1). Singletons are left out. */
export function groupSimilar(
  hashes: readonly string[],
  threshold: number,
): number[][] {
  const parent = hashes.map((_, i) => i);
  const find = (i: number): number =>
    parent[i] === i ? i : (parent[i] = find(parent[i]!));
  for (let i = 0; i < hashes.length; i++)
    for (let j = i + 1; j < hashes.length; j++)
      if (similarity(hashes[i]!, hashes[j]!) >= threshold)
        parent[find(j)] = find(i);
  const groups = new Map<number, number[]>();
  hashes.forEach((_, i) =>
    groups.set(find(i), [...(groups.get(find(i)) ?? []), i]),
  );
  return [...groups.values()].filter((g) => g.length > 1);
}

/** The largest centred rectangle of a ratio such as `16/9` or `1` inside a picture. */
export function cropRect(
  width: number,
  height: number,
  ratio: string | number,
): { x: number; y: number; width: number; height: number } {
  const [a, b = '1'] = String(ratio).split('/');
  const wanted = Number(a) / Number(b);
  if (!Number.isFinite(wanted) || wanted <= 0)
    return { x: 0, y: 0, width, height };
  let w = width;
  let h = w / wanted;
  if (h > height) {
    h = height;
    w = h * wanted;
  }
  w = Math.max(1, Math.round(w));
  h = Math.max(1, Math.round(h));
  return {
    x: Math.round((width - w) / 2),
    y: Math.round((height - h) / 2),
    width: w,
    height: h,
  };
}

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export type WarSlideLayout = 'one-per-page' | 'two-up' | 'contact-sheet';

/** A self-contained HTML page with the pictures and captions, built locally. */
export function slidesHtml(
  items: readonly { src: string; alt?: string; caption?: string }[],
  layout: WarSlideLayout = 'one-per-page',
  title = 'Slides',
): string {
  const columns = layout === 'one-per-page' ? 1 : layout === 'two-up' ? 2 : 4;
  const figures = items
    .map(
      (item) =>
        `<figure><img src="${escapeHtml(item.src)}" alt="${escapeHtml(item.alt ?? '')}"><figcaption>${escapeHtml(item.caption ?? item.alt ?? '')}</figcaption></figure>`,
    )
    .join('\n');
  const page = layout === 'one-per-page' ? 'figure{break-after:page}' : '';
  return `<!doctype html><html lang="en"><meta charset="utf-8"><title>${escapeHtml(title)}</title><style>body{margin:1rem;display:grid;grid-template-columns:repeat(${columns},1fr);gap:1rem}img{max-inline-size:100%}figcaption{font:0.9rem sans-serif}${page}</style><body>${figures}</body></html>`;
}

export interface WarTileSource {
  /** Full size of the picture in pixels at the sharpest level. */
  width: number;
  height: number;
  tileSize: number;
  /** Address of one tile; level 0 is the sharpest. */
  url: (level: number, x: number, y: number) => string;
}

export const tileLevels = (s: WarTileSource): number =>
  Math.max(
    1,
    Math.ceil(Math.log2(Math.max(s.width, s.height) / s.tileSize)) + 1,
  );

/** Level of detail for a zoom: sharper levels as the picture is enlarged. */
export function levelFor(
  s: WarTileSource,
  shownWidth: number,
  zoom: number,
): number {
  const wanted = s.width / (shownWidth * zoom) || 1;
  return Math.min(
    tileLevels(s) - 1,
    Math.max(0, Math.floor(Math.log2(wanted))),
  );
}

export interface WarTile {
  level: number;
  x: number;
  y: number;
  /** Position and size as fractions of the whole picture. */
  left: number;
  top: number;
  w: number;
  h: number;
  url: string;
}

/** Tiles that cover a window given as fractions of the picture (0 to 1). */
export function visibleTiles(
  s: WarTileSource,
  level: number,
  win: { x0: number; y0: number; x1: number; y1: number },
): WarTile[] {
  const scale = 2 ** level;
  const span = s.tileSize * scale;
  const cols = Math.ceil(s.width / span);
  const rows = Math.ceil(s.height / span);
  const from = (v: number, n: number) =>
    Math.max(0, Math.min(n - 1, Math.floor(v * n)));
  const out: WarTile[] = [];
  for (let y = from(win.y0, rows); y <= from(win.y1, rows); y++)
    for (let x = from(win.x0, cols); x <= from(win.x1, cols); x++)
      out.push({
        level,
        x,
        y,
        left: (x * span) / s.width,
        top: (y * span) / s.height,
        w: Math.min(span, s.width - x * span) / s.width,
        h: Math.min(span, s.height - y * span) / s.height,
        url: s.url(level, x, y),
      });
  return out;
}

/** A cache that keeps at most `limit` entries, dropping the least recently used. */
export class TileCache<T> {
  private readonly map = new Map<string, T>();
  constructor(readonly limit: number) {}
  get size(): number {
    return this.map.size;
  }
  get(key: string): T | undefined {
    const value = this.map.get(key);
    if (value !== undefined) {
      this.map.delete(key);
      this.map.set(key, value);
    }
    return value;
  }
  set(key: string, value: T, onDrop?: (value: T) => void): void {
    this.map.delete(key);
    this.map.set(key, value);
    while (this.map.size > this.limit) {
      const oldest = this.map.keys().next().value as string;
      onDrop?.(this.map.get(oldest)!);
      this.map.delete(oldest);
    }
  }
}

/** Colour of a pixel as `#rrggbb` and `rgba()` text. */
export function pixelText(rgba: ArrayLike<number>): {
  hex: string;
  css: string;
} {
  const [r = 0, g = 0, b = 0, a = 255] = Array.from(rgba);
  const hex = `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
  return {
    hex,
    css: `${'rgb'}a(${r}, ${g}, ${b}, ${Math.round((a / 255) * 100) / 100})`,
  };
}
