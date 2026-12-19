/** Framework-free helpers of `war-image-comparer`: alignment, histograms, change classes, text diff and tiles. */
import { averageHash, similarity } from './image-tools.js';
import type { WarImageComparerArea } from './image-diff.js';

/** Brightness of RGBA pixels, 0 to 255. */
export function greyOf(rgba: ArrayLike<number>): Float32Array {
  const out = new Float32Array(rgba.length / 4);
  for (let i = 0; i < out.length; i++)
    out[i] =
      0.299 * rgba[i * 4]! +
      0.587 * rgba[i * 4 + 1]! +
      0.114 * rgba[i * 4 + 2]!;
  return out;
}

export interface WarImageAlignment {
  /** Moves the second image, as a fraction of its width and height. */
  dx: number;
  dy: number;
  /** Scales the second image about its centre. */
  scale: number;
  /** 0 to 1: how much better the match is than no alignment. */
  confidence: number;
}

function sample(
  grey: Float32Array,
  w: number,
  h: number,
  x: number,
  y: number,
): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  if (ix < 0 || iy < 0 || ix >= w - 1 || iy >= h - 1) return NaN;
  const fx = x - ix;
  const fy = y - iy;
  const at = (a: number, b: number) => grey[b * w + a]!;
  return (
    at(ix, iy) * (1 - fx) * (1 - fy) +
    at(ix + 1, iy) * fx * (1 - fy) +
    at(ix, iy + 1) * (1 - fx) * fy +
    at(ix + 1, iy + 1) * fx * fy
  );
}

function error(
  a: Float32Array,
  b: Float32Array,
  w: number,
  h: number,
  dx: number,
  dy: number,
  scale: number,
): number {
  let sum = 0;
  let n = 0;
  for (let y = 2; y < h - 2; y++)
    for (let x = 2; x < w - 2; x++) {
      // Where the point of `a` sits in `b` after the move and the scale.
      const bx = (x - w / 2) / scale + w / 2 - dx * w;
      const by = (y - h / 2) / scale + h / 2 - dy * h;
      const v = sample(b, w, h, bx, by);
      if (Number.isNaN(v)) continue;
      sum += Math.abs(a[y * w + x]! - v);
      n++;
    }
  return n > (w * h) / 4 ? sum / n : Infinity;
}

/**
 * Finds how to move and scale the second grey image so it lines up with the
 * first. A coarse search over the offsets and scales, refined once. Both
 * images must have the same size.
 */
export function alignGrey(
  a: Float32Array,
  b: Float32Array,
  w: number,
  h: number,
  range = { shift: 0.15, scale: 0.15 },
): WarImageAlignment {
  const base = error(a, b, w, h, 0, 0, 1);
  let best = { dx: 0, dy: 0, scale: 1, err: base };
  const search = (
    cx: number,
    cy: number,
    cs: number,
    sx: number,
    ss: number,
    steps: number,
  ) => {
    for (let i = -steps; i <= steps; i++)
      for (let j = -steps; j <= steps; j++)
        for (let k = -steps; k <= steps; k++) {
          const dx = cx + (i * sx) / steps;
          const dy = cy + (j * sx) / steps;
          const sc = cs + (k * ss) / steps;
          const err = error(a, b, w, h, dx, dy, sc);
          if (err < best.err - 1e-9) best = { dx, dy, scale: sc, err };
        }
  };
  search(0, 0, 1, range.shift, range.scale, 6);
  search(best.dx, best.dy, best.scale, range.shift / 6, range.scale / 6, 4);
  const spread = (() => {
    const mean = a.reduce((s, v) => s + v, 0) / (a.length || 1);
    return a.reduce((s, v) => s + Math.abs(v - mean), 0) / (a.length || 1);
  })();
  const gain = Number.isFinite(base) && base > 0 ? (base - best.err) / base : 0;
  const quality = spread > 0 ? 1 - Math.min(1, best.err / spread) : 0;
  const confidence = Math.max(0, Math.min(1, 0.5 * gain + 0.5 * quality));
  return {
    dx: Math.round(best.dx * 1000) / 1000,
    dy: Math.round(best.dy * 1000) / 1000,
    scale: Math.round(best.scale * 1000) / 1000,
    confidence: Math.round(confidence * 100) / 100,
  };
}

/** Counts of brightness in `bins` equal steps. */
export function histogram(rgba: ArrayLike<number>, bins = 32): number[] {
  const out = new Array<number>(bins).fill(0);
  const grey = greyOf(rgba);
  for (const v of grey)
    out[Math.min(bins - 1, Math.floor((v / 256) * bins))]!++;
  return out;
}

export type WarChangeKind = 'added' | 'removed' | 'moved' | 'changed';

export interface WarImageChange extends WarImageComparerArea {
  kind: WarChangeKind;
  /** For `moved`: where it came from. */
  from?: WarImageComparerArea;
}

/** The region reduced to 8 by 8 pixels, each the average of its block. */
const crop = (
  rgba: ArrayLike<number>,
  w: number,
  r: WarImageComparerArea,
): Uint8ClampedArray => {
  const out = new Uint8ClampedArray(64 * 4);
  for (let j = 0; j < 8; j++)
    for (let i = 0; i < 8; i++) {
      const x0 = Math.floor(r.x + (i * r.width) / 8);
      const x1 = Math.max(x0 + 1, Math.floor(r.x + ((i + 1) * r.width) / 8));
      const y0 = Math.floor(r.y + (j * r.height) / 8);
      const y1 = Math.max(y0 + 1, Math.floor(r.y + ((j + 1) * r.height) / 8));
      const sum = [0, 0, 0, 0];
      let n = 0;
      for (let y = y0; y < y1; y++)
        for (let x = Math.min(x0, w - 1); x < Math.min(x1, w); x++) {
          for (let c = 0; c < 4; c++) sum[c]! += rgba[(y * w + x) * 4 + c]!;
          n++;
        }
      for (let c = 0; c < 4; c++)
        out[(j * 8 + i) * 4 + c] = n ? sum[c]! / n : 0;
    }
  return out;
};

/** How much brightness varies inside a region; flat areas are near zero. */
const busy = (
  rgba: ArrayLike<number>,
  w: number,
  r: WarImageComparerArea,
): number => {
  const values: number[] = [];
  for (let y = r.y; y < r.y + r.height; y++)
    for (let x = r.x; x < r.x + r.width; x++) {
      const i = (y * w + x) * 4;
      values.push(
        0.299 * rgba[i]! + 0.587 * rgba[i + 1]! + 0.114 * rgba[i + 2]!,
      );
    }
  const mean = values.reduce((s, v) => s + v, 0) / (values.length || 1);
  return (
    values.reduce((s, v) => s + Math.abs(v - mean), 0) / (values.length || 1)
  );
};

/**
 * The middle of a region, away from its borders: cells of the diff grid rarely
 * line up with the object, so the look of a region is taken from there.
 */
function getRegionMiddle(r: WarImageComparerArea): WarImageComparerArea {
  return {
    x: r.x + Math.floor(r.width * 0.2),
    y: r.y + Math.floor(r.height * 0.2),
    width: Math.max(1, Math.floor(r.width * 0.6)),
    height: Math.max(1, Math.floor(r.height * 0.6)),
  };
}

/**
 * Names each changed region: `added` when only the second image has content
 * there, `removed` when only the first has, `moved` when a removed and an
 * added region look alike, otherwise `changed`.
 */
export function classifyChanges(
  before: ArrayLike<number>,
  after: ArrayLike<number>,
  width: number,
  regions: readonly WarImageComparerArea[],
  flat = 6,
): WarImageChange[] {
  const out: WarImageChange[] = regions.map((r) => {
    const b = busy(before, width, r);
    const a = busy(after, width, r);
    const kind: WarChangeKind =
      b < flat && a >= flat
        ? 'added'
        : a < flat && b >= flat
          ? 'removed'
          : 'changed';
    return { ...r, kind };
  });
  const removed = out.filter((c) => c.kind === 'removed');
  const added = out.filter((c) => c.kind === 'added');
  const used = new Set<WarImageChange>();
  const tone = (rgba: ArrayLike<number>, r: WarImageComparerArea) =>
    greyOf(crop(rgba, width, getRegionMiddle(r))).reduce((a, v) => a + v, 0) / 64;
  for (const gone of removed) {
    const look = averageHash(crop(before, width, getRegionMiddle(gone)));
    const twin = added.find(
      (c) =>
        !used.has(c) &&
        Math.abs(c.width - gone.width) <= 16 &&
        Math.abs(c.height - gone.height) <= 16 &&
        Math.abs(tone(after, c) - tone(before, gone)) <= 12 &&
        similarity(look, averageHash(crop(after, width, getRegionMiddle(c)))) >= 0.8,
    );
    if (twin) {
      used.add(twin);
      twin.kind = 'moved';
      twin.from = {
        x: gone.x,
        y: gone.y,
        width: gone.width,
        height: gone.height,
      };
      out.splice(out.indexOf(gone), 1);
    }
  }
  return out;
}

export interface WarTextChange {
  kind: 'added' | 'removed' | 'same';
  text: string;
}

/** Word by word difference of two texts; the texts come from the host, nothing is read from pixels. */
export function textDiff(before: string, after: string): WarTextChange[] {
  const a = before.split(/\s+/).filter(Boolean);
  const b = after.split(/\s+/).filter(Boolean);
  const table = Array.from({ length: a.length + 1 }, () =>
    new Array<number>(b.length + 1).fill(0),
  );
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      table[i]![j] =
        a[i] === b[j]
          ? table[i + 1]![j + 1]! + 1
          : Math.max(table[i + 1]![j]!, table[i]![j + 1]!);
  const out: WarTextChange[] = [];
  let i = 0;
  let j = 0;
  const push = (kind: WarTextChange['kind'], text: string) => {
    const last = out.at(-1);
    if (last?.kind === kind) last.text += ` ${text}`;
    else out.push({ kind, text });
  };
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) {
      push('same', a[i]!);
      i++;
      j++;
    } else if (
      j < b.length &&
      (i === a.length || table[i]![j + 1]! >= table[i + 1]![j]!)
    )
      push('added', b[j++]!);
    else push('removed', a[i++]!);
  }
  return out;
}

export interface WarImageDiffSource {
  /** A difference image made elsewhere, for example by a test pipeline. */
  image?: string;
  /** Equal pixels in percent, as the server counted them. */
  score?: number;
}
