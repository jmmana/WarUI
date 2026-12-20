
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
export const latinDigits = (text: string): string =>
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


export const finite = (value: unknown): number | null => {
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
        label = record[xField];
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
