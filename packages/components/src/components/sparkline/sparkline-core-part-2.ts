
import { type WarSparklinePoint, extent, type WarSparklineCurve, type WarSparklineShape, readPoints } from './sparkline-core-part-1.js';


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


export type XY = readonly [number, number];

export const n2 = (value: number) => Math.round(value * 100) / 100;

export const at = ([x, y]: XY) => `${n2(x)} ${n2(y)}`;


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
