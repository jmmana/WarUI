/** Pure gauge scale and geometry math, plus a headless controller. */

export type WarGaugeScale = 'linear' | 'log';

export interface WarGaugeDomain {
  min: number;
  max: number;
  scale?: WarGaugeScale;
  logBase?: number;
  /** Maps a value to a 0-1 position; replaces `scale`. */
  scaleFn?: (value: number, min: number, max: number) => number;
  /** Inverse of `scaleFn`. */
  invertScaleFn?: (ratio: number, min: number, max: number) => number;
}

export const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

export const finite = (value: unknown, fallback: number): number =>
  typeof value === 'number' && Number.isFinite(value) ? value : fallback;

/** Position of `value` in the domain; may fall outside 0-1. @exception default-path */
export function toRatio(value: number, d: WarGaugeDomain): number {
  if (d.scaleFn) return finite(d.scaleFn(value, d.min, d.max), 0);
  if (d.scale === 'log' && d.min > 0 && d.max > d.min)
    return Math.log(Math.max(value, d.min) / d.min) / Math.log(d.max / d.min);
  return d.max === d.min ? 0 : (value - d.min) / (d.max - d.min);
}

export function fromRatio(ratio: number, d: WarGaugeDomain): number {
  if (d.invertScaleFn) return d.invertScaleFn(ratio, d.min, d.max);
  if (d.scale === 'log' && d.min > 0 && d.max > d.min)
    return d.min * (d.max / d.min) ** ratio;
  return d.min + (d.max - d.min) * ratio;
}

export function snap(value: number, step: number, min: number): number {
  if (!(step > 0)) return value;
  const decimals = String(step).split('.')[1]?.length ?? 0;
  return Number(
    (min + Math.round((value - min) / step) * step).toFixed(decimals),
  );
}

/** Point on a circle; 0 degrees is up and angles grow clockwise. */
export function polar(
  cx: number,
  cy: number,
  radius: number,
  degrees: number,
): [number, number] {
  const a = ((degrees - 90) * Math.PI) / 180;
  return [cx + radius * Math.cos(a), cy + radius * Math.sin(a)];
}

const n = (value: number) => Math.round(value * 1000) / 1000;

/** Filled ring segment between two angles, with optional rounded corners. */
export function sectorPath(
  cx: number,
  cy: number,
  inner: number,
  outer: number,
  from: number,
  to: number,
  corner = 0,
): string {
  const [a0, a1] = from <= to ? [from, to] : [to, from];
  const sweep = Math.min(a1 - a0, 360);
  if (sweep <= 0.001) return '';
  const at = (r: number, a: number) => polar(cx, cy, r, a).map(n).join(' ');
  const arc = (r: number, end: number, span: number, clockwise: 0 | 1) =>
    `A ${n(r)} ${n(r)} 0 ${span > 180 ? 1 : 0} ${clockwise} ${at(r, end)}`;
  if (sweep >= 359.999) {
    const ring = (r: number, way: 0 | 1) =>
      `M ${at(r, 0)} A ${n(r)} ${n(r)} 0 1 ${way} ${at(r, 180)} A ${n(r)} ${n(r)} 0 1 ${way} ${at(r, 0)} Z`;
    return `${ring(outer, 1)} ${ring(inner, 0)}`;
  }
  const deg = 180 / Math.PI;
  const c = Math.max(
    0,
    Math.min(corner, (outer - inner) / 2, (sweep / deg) * inner * 0.45),
  );
  if (c < 0.1)
    return `M ${at(outer, a0)} ${arc(outer, a0 + sweep, sweep, 1)} L ${at(inner, a0 + sweep)} ${arc(inner, a0, sweep, 0)} Z`;
  const o = Math.asin(c / (outer - c)) * deg;
  const i = Math.asin(c / (inner + c)) * deg;
  const end = a0 + sweep;
  const q = (r: number, a: number, r2: number, a2: number) =>
    `Q ${at(r, a)} ${at(r2, a2)}`;
  return [
    `M ${at(outer, a0 + o)}`,
    arc(outer, end - o, sweep - 2 * o, 1),
    q(outer, end, outer - c, end),
    `L ${at(inner + c, end)}`,
    q(inner, end, inner, end - i),
    arc(inner, a0 + i, sweep - 2 * i, 0),
    q(inner, a0, inner + c, a0),
    `L ${at(outer - c, a0)}`,
    q(outer, a0, outer, a0 + o),
    'Z',
  ].join(' ');
}

export interface WarGaugeBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Tight box around an arc of radius `r` centred at 0,0. */
export function arcBox(
  radius: number,
  from: number,
  to: number,
  hole: number,
): WarGaugeBox {
  const [a0, a1] = from <= to ? [from, to] : [to, from];
  const angles = [a0, a1];
  for (let a = Math.ceil(a0 / 90) * 90; a <= a1; a += 90) angles.push(a);
  const points = angles.map((a) => polar(0, 0, radius, a));
  // Keep room around the centre for the readout.
  points.push([-hole, -hole / 2], [hole, hole / 2]);
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return {
    x,
    y,
    width: Math.max(...xs) - x,
    height: Math.max(...ys) - y,
  };
}

export interface WarGaugeControllerOptions extends WarGaugeDomain {
  value?: number;
  step?: number;
  startAngle?: number;
  endAngle?: number;
  onChange?: (value: number) => void;
}

/** Builds the function that maps a point relative to the dial centre to a value. */
function createPointToValue(
  options: WarGaugeControllerOptions,
  startAngle: number,
  endAngle: number,
) {
  return (x: number, y: number) => {
    let angle = (Math.atan2(y, x) * 180) / Math.PI + 90;
    const middle = (startAngle + endAngle) / 2;
    angle = ((((angle - middle + 180) % 360) + 360) % 360) + middle - 180;
    return fromRatio(
      clamp((angle - startAngle) / (endAngle - startAngle), 0, 1),
      options,
    );
  };
}

/** Headless gauge state for custom renderings. */
export function createGaugeController(options: WarGaugeControllerOptions) {
  const { startAngle = -135, endAngle = 135, step = 1 } = options;
  let value = clamp(options.value ?? options.min, options.min, options.max);
  const set = (next: number) => {
    const snapped = clamp(
      snap(next, step, options.min),
      options.min,
      options.max,
    );
    if (snapped === value) return;
    value = snapped;
    options.onChange?.(value);
  };
  const valueToAngle = (v = value) =>
    startAngle + clamp(toRatio(v, options), 0, 1) * (endAngle - startAngle);
  const pointToValue = createPointToValue(options, startAngle, endAngle);
  return {
    get value() {
      return value;
    },
    setValue: set,
    valueToAngle,
    pointToValue,
    getAriaProps: () => ({
      role: 'slider',
      tabindex: '0',
      'aria-valuemin': String(options.min),
      'aria-valuemax': String(options.max),
      'aria-valuenow': String(value),
    }),
    getPointerProps: () => ({
      onPointerDown(event: PointerEvent) {
        const box = (event.currentTarget as Element).getBoundingClientRect();
        set(
          pointToValue(
            event.clientX - box.left - box.width / 2,
            event.clientY - box.top - box.height / 2,
          ),
        );
      },
    }),
  };
}
