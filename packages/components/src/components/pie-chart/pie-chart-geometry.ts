/** Framework-free arc, share and label geometry of `war-pie-chart`. */

const n = (value: number) => Math.round(value * 100) / 100;

/** Point at `degrees` clockwise from twelve o'clock. */
export function polar(
  cx: number,
  cy: number,
  r: number,
  degrees: number,
): [number, number] {
  const a = (degrees * Math.PI) / 180;
  return [n(cx + r * Math.sin(a)), n(cy - r * Math.cos(a))];
}

/** A ring sector from `from` to `to` degrees, with optional rounded corners. */
export function arcPath(
  cx: number,
  cy: number,
  inner: number,
  outer: number,
  from: number,
  to: number,
  corner = 0,
): string {
  const span = to - from;
  if (span <= 0) return '';
  const p = (r: number, a: number) => polar(cx, cy, r, a).join(' ');
  const arc = (r: number, end: number, large: boolean, sweep: number) =>
    `A${n(r)} ${n(r)} 0 ${large ? 1 : 0} ${sweep} ${p(r, end)}`;
  if (span >= 359.99) {
    const ring = (r: number, sweep: number) =>
      `M${p(r, 0)}${arc(r, 180, false, sweep)}${arc(r, 360, false, sweep)}Z`;
    return ring(outer, 1) + (inner > 0 ? ring(inner, 0) : '');
  }
  const radial = (outer - inner) / 2;
  const c = Math.max(
    0,
    Math.min(corner, radial, (outer * span * Math.PI) / 720),
  );
  const turn = (r: number) => (r > 0 ? (c / r) * (180 / Math.PI) : 0);
  const o = turn(outer);
  const i = inner > c ? turn(inner) : 0;
  const q = (r: number, a: number, r2: number, a2: number) =>
    `Q${p(r, a)} ${p(r2, a2)}`;
  const large = span - 2 * o > 180;
  let d = c
    ? `M${p(outer - c, from)}${q(outer, from, outer, from + o)}${arc(outer, to - o, large, 1)}${q(outer, to, outer - c, to)}`
    : `M${p(outer, from)}${arc(outer, to, large, 1)}`;
  if (inner <= 0) return `${d}L${p(0, 0)}Z`;
  d +=
    c && i
      ? `L${p(inner + c, to)}${q(inner, to, inner, to - i)}${arc(inner, from + i, span - 2 * i > 180, 0)}${q(inner, from, inner + c, from)}`
      : `L${p(inner, to)}${arc(inner, from, span > 180, 0)}`;
  return `${d}Z`;
}

/**
 * Shares of a total in percent. With `round`, uses the largest remainder method
 * so the shown values add to exactly the rounded whole.
 * @exception default-path
 */
export function shares(
  values: readonly number[],
  total: number,
  precision = 1,
  round = true,
): number[] {
  if (!(total > 0)) return values.map(() => 0);
  const exact = values.map((v) => (v / total) * 100);
  if (!round) return exact;
  const unit = 10 ** precision;
  const floors = exact.map((v) => Math.floor(v * unit));
  const sum = Math.round(exact.reduce((a, b) => a + b, 0) * unit);
  let left = sum - floors.reduce((a, b) => a + b, 0);
  const order = exact
    .map((v, i) => [v * unit - floors[i]!, i] as const)
    .sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  for (const [, i] of order) {
    if (left-- <= 0) break;
    floors[i]!++;
  }
  return floors.map((v) => v / unit);
}

/** Moves label rows apart so none overlap, keeping them inside `[top, bottom]`. */
export function spread(
  wanted: readonly number[],
  gap: number,
  top: number,
  bottom: number,
): number[] {
  const order = wanted
    .map((y, i) => [y, i] as const)
    .sort((a, b) => a[0] - b[0]);
  const out = new Array<number>(wanted.length);
  let floor = top;
  for (const [y, i] of order) {
    out[i] = Math.max(y, floor);
    floor = out[i] + gap;
  }
  let ceiling = bottom;
  for (let k = order.length - 1; k >= 0; k--) {
    const i = order[k]![1];
    out[i] = Math.min(out[i]!, ceiling);
    ceiling = out[i] - gap;
  }
  return out;
}
