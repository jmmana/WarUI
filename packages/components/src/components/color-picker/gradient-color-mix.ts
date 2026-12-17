import { type Vec3, rgbUnit, fromRgbUnit, toLinear, toGamma, srgbToLab, srgbToOklab, labToSrgb, oklabToSrgb, toPolar, fromPolar } from './spaces.js';
import { normalize } from './color.js';
import { mod360, clampN, makeStop, cloneGradient } from './gradient-model.js';
import type { Full, WarColorPickerInterpolationSpace, WarColorPickerHueMethod, WarColorPickerGradient, WarColorPickerGradientStop } from './gradient-types.js';

/* ---------- interpolation ---------- */
const POLAR = new Set(['oklch', 'lch', 'hsl']);

export const isPolar = (space: string | undefined) =>
  space !== undefined && POLAR.has(space);

function hueMix(a: number, b: number, t: number, method: string): number {
  if (Number.isNaN(a)) return b;
  if (Number.isNaN(b)) return a;
  let d = b - a;
  if (method === 'shorter') d = ((((d + 180) % 360) + 360) % 360) - 180;
  else if (method === 'longer') {
    d = ((((d + 180) % 360) + 360) % 360) - 180;
    d = d > 0 ? d - 360 : d < 0 ? d + 360 : 360;
  } else if (method === 'increasing') d = d < 0 ? d + 360 : d;
  else d = d > 0 ? d - 360 : d;
  return mod360(a + d * t);
}

const hslOf = (c: Full): Vec3 => {
  const l = (c.v / 100) * (1 - c.s / 200);
  const s = l === 0 || l === 1 ? 0 : (c.v / 100 - l) / Math.min(l, 1 - l);
  return [c.s === 0 || c.v === 0 ? NaN : c.h, s, l];
};

const fromHsl = (h: number, s: number, l: number, a: number): Full => {
  const v = l + s * Math.min(l, 1 - l);
  return normalize({
    h: Number.isNaN(h) ? 0 : h,
    s: v === 0 ? 0 : 200 * (1 - l / v),
    v: v * 100,
    a,
  });
};

/** Mixes two colours at t (0..1) in a CSS interpolation space, premultiplied by alpha. */
export function mixColors(
  c1: Full,
  c2: Full,
  t: number,
  space: WarColorPickerInterpolationSpace = 'srgb',
  hue: WarColorPickerHueMethod = 'shorter',
): Full {
  const a = c1.a + (c2.a - c1.a) * t;
  const w1 = c1.a * (1 - t),
    w2 = c2.a * t;
  const norm = (x: number, y: number) =>
    w1 + w2 === 0 ? (x + y) / 2 : (x * w1 + y * w2) / (w1 + w2);
  const rgb1 = rgbUnit(c1),
    rgb2 = rgbUnit(c2);
  const lerpV = (p: readonly number[], q: readonly number[]) =>
    p.map((x, i) => norm(x, q[i]!)) as Vec3;
  if (space === 'srgb')
    return normalize(fromRgbUnit(lerpV(rgb1, rgb2), a, c1.h));
  if (space === 'srgb-linear')
    return normalize(
      fromRgbUnit(
        lerpV(rgb1.map(toLinear), rgb2.map(toLinear)).map(toGamma),
        a,
        c1.h,
      ),
    );
  if (space === 'hsl') {
    const p = hslOf(c1),
      q = hslOf(c2);
    return fromHsl(
      hueMix(p[0], q[0], t, hue),
      norm(p[1], q[1]),
      norm(p[2], q[2]),
      a,
    );
  }
  const toSpace = space === 'lab' || space === 'lch' ? srgbToLab : srgbToOklab;
  const back = space === 'lab' || space === 'lch' ? labToSrgb : oklabToSrgb;
  const p = toSpace(rgb1),
    q = toSpace(rgb2);
  if (space === 'oklab' || space === 'lab')
    return normalize(fromRgbUnit(back(lerpV(p, q)), a, c1.h));
  const [cp, hp] = toPolar(p[1], p[2]),
    [cq, hq] = toPolar(q[1], q[2]);
  const [aa, bb] = fromPolar(norm(cp, cq), hueMix(hp, hq, t, hue));
  return normalize(fromRgbUnit(back([norm(p[0], q[0]), aa, bb]), a, c1.h));
}


/** Stops with two-position stops expanded; in the gradient unit. */
export function flatStops(
  g: WarColorPickerGradient,
): { color: Full; position: number; hint?: number }[] {
  const out: { color: Full; position: number; hint?: number }[] = [];
  g.stops.forEach((s, i) => {
    out.push({ color: s.color, position: s.position });
    if (s.end !== undefined && s.end !== s.position)
      out.push({ color: s.color, position: s.end });
    const hint = g.hints[i];
    if (hint !== undefined && i < g.stops.length - 1)
      out[out.length - 1]!.hint = hint;
  });
  return out;
}

/** The colour at a position along the gradient line, as a browser would render it. */
export function colorAt(g: WarColorPickerGradient, position: number): Full {
  const list = flatStops(g);
  if (position <= list[0]!.position) return list[0]!.color;
  const last = list[list.length - 1]!;
  if (position >= last.position) return last.color;
  for (let i = 0; i < list.length - 1; i++) {
    const a = list[i]!,
      b = list[i + 1]!;
    if (position >= a.position && position <= b.position) {
      const span = b.position - a.position;
      if (span <= 0) return b.color;
      let t = (position - a.position) / span;
      if (a.hint !== undefined) {
        const h = clampN((a.hint - a.position) / span, 1e-6, 1 - 1e-6);
        t = t ** (Math.log(0.5) / Math.log(h));
      }
      return mixColors(a.color, b.color, t, g.space, g.hue);
    }
  }
  return last.color;
}

/** Gradient with precomputed intermediate stops, for browsers without interpolation-space support. */
export function fallbackGradient(
  g: WarColorPickerGradient,
  perSegment = 8,
): WarColorPickerGradient {
  const flat = flatStops(g);
  const stops: WarColorPickerGradientStop[] = [];
  flat.forEach((s, i) => {
    stops.push(makeStop(s.color, s.position));
    const next = flat[i + 1];
    if (!next) return;
    for (let k = 1; k <= perSegment; k++) {
      const p =
        s.position + ((next.position - s.position) * k) / (perSegment + 1);
      stops.push(makeStop(colorAt(g, p), p));
    }
  });
  const out = cloneGradient(g);
  out.stops = stops;
  out.hints = stops.slice(1).map(() => undefined);
  delete out.space;
  delete out.hue;
  return out;
}
