/** Framework-free polar geometry of `war-radar-chart`. */

const n = (value: number) => Math.round(value * 100) / 100;

export function polarPoint(
  cx: number,
  cy: number,
  r: number,
  degrees: number,
): [number, number] {
  const a = (degrees * Math.PI) / 180;
  return [n(cx + r * Math.sin(a)), n(cy - r * Math.cos(a))];
}

/** Where a value sits between the centre (0) and the outer ring (1). */
export function position(
  value: number,
  low: number,
  high: number,
  scale: 'linear' | 'log' | 'sqrt' = 'linear',
  inverted = false,
): number {
  const f =
    scale === 'log'
      ? (v: number) => Math.log10(Math.max(v, low > 0 ? low : 1))
      : scale === 'sqrt'
        ? (v: number) => Math.sqrt(Math.max(0, v))
        : (v: number) => v;
  const span = f(high) - f(low);
  const t = span ? (f(value) - f(low)) / span : 0;
  const clamped = Math.min(1, Math.max(0, t));
  return inverted ? 1 - clamped : clamped;
}

/** Closed curve through the points. */
export function smoothClosed(points: [number, number][]): string {
  const size = points.length;
  if (size < 3) return '';
  const at = (i: number) => points[(i + size) % size]!;
  let d = `M${at(0).join(' ')}`;
  for (let i = 0; i < size; i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += `C${n(b[0] + (c[0] - a[0]) / 6)} ${n(b[1] + (c[1] - a[1]) / 6)} ${n(c[0] - (e[0] - b[0]) / 6)} ${n(c[1] - (e[1] - b[1]) / 6)} ${c.join(' ')}`;
  }
  return `${d}Z`;
}

/** Area of the polygon as a share of the polygon with every value at 1. */
export function polygonArea(fractions: readonly number[]): number {
  const size = fractions.length;
  if (size < 3) return 0;
  return (
    fractions.reduce((sum, f, i) => sum + f * fractions[(i + 1) % size]!, 0) /
    size
  );
}
