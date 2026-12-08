/** Framework-free data, scale and geometry helpers of war-sparkline; safe to run on a server or in a worker. */

export type WarSparklineType =
  'line' | 'area' | 'bar' | 'column' | 'points' | 'winLoss' | 'pie' | 'bullet';
export type WarSparklineCurve = 'linear' | 'smooth' | 'step';
export type WarSparklineNullHandling = 'gap' | 'interpolate' | 'zero';
export type WarSparklineDownsampleMethod = 'lttb' | 'minmax' | 'average';
export type WarSparklineShape = 'circle' | 'square' | 'diamond' | 'triangle';

export interface WarSparklinePoint {
  /** Position in the (windowed) data. */
  index: number;
  x: number;
  /** `null` when the value is missing. */
  y: number | null;
  label: string;
  raw: unknown;
}

export interface WarSparklineFields {
  xField?: string;
  yField?: string;
  labelField?: string;
}

/** Turns digits of any numbering system (Arabic, Devanagari, Thai...) into ASCII. */
const latinDigits = (text: string): string =>
  text
    .replace(/\p{Nd}/gu, (digit) => {
      const code = digit.codePointAt(0)!;
      let zero = code;
      while (code - zero < 9 && /\p{Nd}/u.test(String.fromCodePoint(zero - 1)))
        zero--;
      return String((code - zero) % 10);
    })
    .replaceAll('\u066b', '.')
    .replaceAll('\u066c', '');

const finite = (value: unknown): number | null => {
  if (value instanceof Date) return value.getTime();
  if (typeof value === 'string' && value.trim() === '') return null;
  const number =
    typeof value === 'number'
      ? value
      : typeof value === 'string'
        ? Number(latinDigits(value))
        : NaN;
  return Number.isFinite(number) ? number : null;
};

/** Accepts numbers, `[x, y]` pairs, objects or a space or comma separated string. */
export function readPoints(
  data: unknown,
  fields: WarSparklineFields = {},
  categories?: readonly string[],
): WarSparklinePoint[] {
  const list: unknown[] = Array.isArray(data)
    ? data
    : typeof data === 'string' && data.trim()
      ? data.trim().split(/[\s,]+/)
      : [];
  const { xField = 'x', yField = 'y', labelField = 'label' } = fields;
  return list.map((raw, index) => {
    let x: number | null = null;
    let y: number | null = null;
    let label = categories?.[index] ?? '';
    if (Array.isArray(raw)) {
      x = finite(raw[0]);
      y = finite(raw[1]);
      if (x === null && typeof raw[0] === 'string') label = raw[0];
    } else if (typeof raw === 'object' && raw !== null) {
      const record = raw as Record<string, unknown>;
      x = finite(record[xField]);
      y = finite(record[yField] ?? record['value']);
      const text = record[labelField];
      if (typeof text === 'string') label = text;
      else if (x === null && typeof record[xField] === 'string')
        label = record[xField] as string;
    } else y = finite(raw);
    return { index, x: x ?? index, y, label, raw };
  });
}

/** Applies the missing value policy; `gap` keeps the `null`s. */
export function fillMissing(
  points: readonly WarSparklinePoint[],
  mode: WarSparklineNullHandling,
): WarSparklinePoint[] {
  if (mode === 'zero')
    return points.map((p) => (p.y === null ? { ...p, y: 0 } : p));
  if (mode === 'interpolate') return points.filter((p) => p.y !== null);
  return [...points];
}

/** Reduces a long series while keeping its shape; the kept points are original points. */
export function downsample(
  points: readonly WarSparklinePoint[],
  max: number,
  method: WarSparklineDownsampleMethod = 'lttb',
): WarSparklinePoint[] {
  const n = points.length;
  if (max < 3 || n <= max) return [...points];
  const out: WarSparklinePoint[] = [points[0]!];
  if (method === 'minmax') {
    const buckets = Math.max(1, Math.floor((max - 2) / 2));
    const size = (n - 2) / buckets;
    for (let b = 0; b < buckets; b++) {
      const from = 1 + Math.floor(b * size);
      const to = 1 + Math.floor((b + 1) * size);
      let low: WarSparklinePoint | undefined;
      let high: WarSparklinePoint | undefined;
      for (let i = from; i < to; i++) {
        const p = points[i]!;
        if (p.y === null) continue;
        if (!low || p.y < low.y!) low = p;
        if (!high || p.y > high.y!) high = p;
      }
      if (!low || !high) out.push(points[from]!);
      else if (low === high) out.push(low);
      else out.push(...(low.index < high.index ? [low, high] : [high, low]));
    }
  } else {
    const size = (n - 2) / (max - 2);
    let previous = points[0]!;
    for (let b = 0; b < max - 2; b++) {
      const from = 1 + Math.floor(b * size);
      const to = Math.max(from + 1, 1 + Math.floor((b + 1) * size));
      if (method === 'average') {
        let sum = 0;
        let count = 0;
        for (let i = from; i < to; i++) {
          const y = points[i]!.y;
          if (y !== null) {
            sum += y;
            count++;
          }
        }
        out.push({ ...points[from]!, y: count ? sum / count : null });
        continue;
      }
      const nextTo = Math.min(n, 1 + Math.floor((b + 2) * size));
      let ax = 0;
      let ay = 0;
      for (let i = to; i < nextTo; i++) {
        ax += points[i]!.x;
        ay += points[i]!.y ?? 0;
      }
      const count = Math.max(1, nextTo - to);
      ax /= count;
      ay /= count;
      let best = points[from]!;
      let area = -1;
      for (let i = from; i < to; i++) {
        const p = points[i]!;
        const next = Math.abs(
          (previous.x - ax) * ((p.y ?? 0) - (previous.y ?? 0)) -
            (previous.x - p.x) * (ay - (previous.y ?? 0)),
        );
        if (next > area) {
          area = next;
          best = p;
        }
      }
      out.push(best);
      previous = best;
    }
  }
  out.push(points[n - 1]!);
  return out;
}

/** Minimum and maximum without spreading (safe for very long series). */
export function extent(values: Iterable<number | null>): [number, number] {
  let low = Infinity;
  let high = -Infinity;
  for (const value of values) {
    if (value === null) continue;
    if (value < low) low = value;
    if (value > high) high = value;
  }
  return low > high ? [0, 1] : [low, high];
}

export interface WarSparklineStats {
  count: number;
  first: number;
  last: number;
  min: number;
  max: number;
  delta: number;
  /** Relative change against the first value, `null` when the first value is 0. */
  ratio: number | null;
}

export function stats(
  points: readonly WarSparklinePoint[],
  from: 'first' | 'previous' = 'first',
): WarSparklineStats | undefined {
  const values = points.flatMap((p) => (p.y === null ? [] : [p.y]));
  if (!values.length) return undefined;
  const [min, max] = extent(values);
  const last = values.at(-1)!;
  const first = values[0]!;
  const base = from === 'previous' ? (values.at(-2) ?? last) : first;
  const delta = last - base;
  return {
    count: values.length,
    first,
    last,
    min,
    max,
    delta,
    ratio: base === 0 ? null : delta / Math.abs(base),
  };
}

type XY = readonly [number, number];
const n2 = (value: number) => Math.round(value * 100) / 100;
const at = ([x, y]: XY) => `${n2(x)} ${n2(y)}`;

/** SVG path through the points. */
export function linePath(
  points: readonly XY[],
  curve: WarSparklineCurve = 'linear',
  tension = 1,
): string {
  if (!points.length) return '';
  let d = `M${at(points[0]!)}`;
  for (let i = 1; i < points.length; i++) {
    const p = points[i]!;
    const a = points[i - 1]!;
    if (curve === 'step') d += `H${n2(p[0])}V${n2(p[1])}`;
    else if (curve === 'smooth') {
      const before = points[i - 2] ?? a;
      const after = points[i + 1] ?? p;
      const k = tension / 6;
      d += `C${at([a[0] + (p[0] - before[0]) * k, a[1] + (p[1] - before[1]) * k])} ${at([p[0] - (after[0] - a[0]) * k, p[1] - (after[1] - a[1]) * k])} ${at(p)}`;
    } else d += `L${at(p)}`;
  }
  return d;
}

export function rectPath(x: number, y: number, w: number, h: number): string {
  return `M${n2(x)} ${n2(y)}h${n2(w)}v${n2(h)}h${n2(-w)}Z`;
}

export function shapePath(
  shape: WarSparklineShape,
  x: number,
  y: number,
  r: number,
): string {
  if (shape === 'square') return rectPath(x - r, y - r, r * 2, r * 2);
  if (shape === 'diamond')
    return `M${at([x, y - r * 1.3])}L${at([x + r * 1.3, y])}L${at([x, y + r * 1.3])}L${at([x - r * 1.3, y])}Z`;
  if (shape === 'triangle')
    return `M${at([x, y - r * 1.2])}L${at([x + r * 1.2, y + r])}L${at([x - r * 1.2, y + r])}Z`;
  return `M${at([x - r, y])}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`;
}

export function slicePath(
  cx: number,
  cy: number,
  r: number,
  from: number,
  to: number,
): string {
  const point = (turn: number): XY => [
    cx + r * Math.sin(turn * 2 * Math.PI),
    cy - r * Math.cos(turn * 2 * Math.PI),
  ];
  if (to - from >= 0.9999) return shapePath('circle', cx, cy, r);
  return `M${at([cx, cy])}L${at(point(from))}A${n2(r)} ${n2(r)} 0 ${to - from > 0.5 ? 1 : 0} 1 ${at(point(to))}Z`;
}

/** A dependency-free SVG string: the static fallback for server rendering and e-mails. */
export function sparklineToSVG(
  data: unknown,
  options: {
    width?: number;
    height?: number;
    type?: 'line' | 'area' | 'bar';
    label?: string;
  } = {},
): string {
  const { width = 120, height = 32, type = 'line' } = options;
  const points = readPoints(data).filter((p) => p.y !== null);
  const [low, high] = extent(points.map((p) => p.y));
  const [x0, x1] = extent(points.map((p) => p.x));
  const bottom = type === 'bar' ? Math.min(0, low) : low;
  const sx = (x: number) => 2 + ((x - x0) / (x1 - x0 || 1)) * (width - 4);
  const sy = (y: number) =>
    height - 2 - ((y - bottom) / (high - bottom || 1)) * (height - 4);
  const xy = points.map((p): XY => [sx(p.x), sy(p.y!)]);
  let body = '';
  if (type === 'bar') {
    const w = (width - 4) / (points.length || 1);
    body = xy
      .map(
        ([, y], i) =>
          `<path fill="currentColor" d="${rectPath(2 + i * w, y, w * 0.8, height - 2 - y)}"/>`,
      )
      .join('');
  } else if (xy.length) {
    const d = linePath(xy);
    if (type === 'area')
      body = `<path fill="currentColor" fill-opacity="0.2" d="${d}V${height - 2}H${n2(xy[0]![0])}Z"/>`;
    body += `<path fill="none" stroke="currentColor" stroke-width="1.5" d="${d}"/>`;
  }
  const label = (options.label ?? '').replace(
    /[&<>"]/g,
    (c) => `&#${c.charCodeAt(0)};`,
  );
  return `<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label}" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${body}</svg>`;
}
