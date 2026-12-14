import {
  normalize,
  serializeColor,
  type WarColorPickerColor,
} from './color.js';
import { contrastRatio, apcaContrast } from './intel.js';
import {
  fromPolar,
  fromRgbUnit,
  labToSrgb,
  oklabToSrgb,
  rgbUnit,
  srgbToLab,
  srgbToOklab,
  toGamma,
  toLinear,
  toPolar,
  type Vec3,
} from './spaces.js';

type Full = Required<WarColorPickerColor>;
export type WarColorPickerGradientType = 'linear' | 'radial' | 'conic';
export type WarColorPickerInterpolationSpace =
  'srgb' | 'srgb-linear' | 'oklab' | 'oklch' | 'lab' | 'lch' | 'hsl';
export type WarColorPickerHueMethod =
  'shorter' | 'longer' | 'increasing' | 'decreasing';
export interface WarColorPickerGradientStop {
  id: number;
  color: Full;
  /** Position in the gradient unit (percent by default). */
  position: number;
  /** End of a two-position stop. */
  end?: number;
  locked?: boolean;
  lockPosition?: boolean;
}
export interface WarColorPickerGradient {
  type: WarColorPickerGradientType;
  angle: number;
  /** Corner keyword the angle came from, kept for faithful output. */
  corner?: string;
  shape: 'circle' | 'ellipse';
  size: string;
  center: { x: number; y: number };
  fromAngle: number;
  repeating: boolean;
  unit: '%' | 'px';
  stops: WarColorPickerGradientStop[];
  /** hints[i] sits between stop i and i + 1. */
  hints: (number | undefined)[];
  space?: WarColorPickerInterpolationSpace;
  hue?: WarColorPickerHueMethod;
}
export interface WarColorPickerGradientOutput {
  colorFormat?: 'hex' | 'rgb' | 'hsl' | 'oklch';
  precision?: number;
  minimal?: boolean;
  keywords?: boolean;
  twoPosition?: boolean;
  stopUnit?: '%' | 'deg';
  /** Formats a colour; defaults to the built-in formatter. */
  format?: (c: Full) => string;
}
export type WarColorPickerGradientParse =
  | { ok: true; gradient: WarColorPickerGradient; layers: number }
  | { ok: false; message: string; offset: number };

let nextId = 1;
export const stopId = () => nextId++;
export const clampN = (n: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, n));
export const mod360 = (n: number) => ((n % 360) + 360) % 360;
const round = (n: number, p: number) => Number(n.toFixed(p));
export const makeStop = (
  color: WarColorPickerColor,
  position: number,
  extra: Partial<WarColorPickerGradientStop> = {},
): WarColorPickerGradientStop => ({
  id: stopId(),
  color: normalize(color),
  position,
  ...extra,
});
export const defaultGradient = (
  from: WarColorPickerColor,
  to: WarColorPickerColor,
): WarColorPickerGradient => ({
  type: 'linear',
  angle: 90,
  shape: 'ellipse',
  size: 'farthest-corner',
  center: { x: 50, y: 50 },
  fromAngle: 0,
  repeating: false,
  unit: '%',
  stops: [makeStop(from, 0), makeStop(to, 100)],
  hints: [undefined],
});
export const cloneGradient = (
  g: WarColorPickerGradient,
): WarColorPickerGradient => ({
  ...g,
  center: { ...g.center },
  stops: g.stops.map((s) => ({ ...s, color: { ...s.color } })),
  hints: [...g.hints],
});
/** Sorts stops by position (stable) and keeps each hint with its pair, clamped between the two stops. */
export const sortStops = (g: WarColorPickerGradient): void => {
  const keyed = new Map<string, number>();
  g.stops.forEach((s, i) => {
    const h = g.hints[i],
      n = g.stops[i + 1];
    if (h !== undefined && n) keyed.set(`${s.id}:${n.id}`, h);
  });
  g.stops.sort((a, b) => a.position - b.position);
  g.hints = g.stops.slice(1).map((n, i) => {
    const s = g.stops[i]!;
    const h = keyed.get(`${s.id}:${n.id}`);
    return h === undefined
      ? undefined
      : clampN(h, s.end ?? s.position, n.position);
  });
};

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

/* ---------- output ---------- */
const KEYWORD: Record<number, string> = {
  0: 'to top',
  45: 'to top right',
  90: 'to right',
  135: 'to bottom right',
  180: 'to bottom',
  225: 'to bottom left',
  270: 'to left',
  315: 'to top left',
};
const CORNERS: Record<string, number> = {
  'top right': 45,
  'bottom right': 135,
  'bottom left': 225,
  'top left': 315,
  top: 0,
  right: 90,
  bottom: 180,
  left: 270,
};
export const angleKeyword = (angle: number, corners = false) =>
  corners || angle % 90 === 0 ? KEYWORD[mod360(angle)] : undefined;
/** Formats a colour in the chosen CSS syntax. */
export function formatStopColor(
  c: Full,
  o: WarColorPickerGradientOutput = {},
): string {
  if (o.format) return o.format(c);
  const p = o.precision ?? 2;
  const format = o.colorFormat ?? 'hex';
  if (format === 'oklch') {
    const [l, a, b] = srgbToOklab(rgbUnit(c));
    const [ch, h] = toPolar(a, b);
    return `oklch(${round(l * 100, p)}% ${round(ch, Math.max(p, 3))} ${Number.isNaN(h) ? 0 : round(h, p)}${c.a < 1 ? ` / ${round(c.a, 3)}` : ''})`;
  }
  return serializeColor(c, format);
}
const pos = (n: number, unit: string, p: number) => `${round(n, p)}${unit}`;
/** The CSS gradient function for a model. */
export function toGradientCSS(
  g: WarColorPickerGradient,
  o: WarColorPickerGradientOutput = {},
): string {
  const p = o.precision ?? 2,
    min = o.minimal ?? false;
  const unit = g.unit;
  const head: string[] = [];
  if (g.space)
    head.push(
      `in ${g.space}${isPolar(g.space) && g.hue && g.hue !== 'shorter' ? ` ${g.hue} hue` : ''}`,
    );
  if (g.type === 'linear') {
    const kw = o.keywords
      ? angleKeyword(g.angle, g.corner !== undefined)
      : undefined;
    if (!(min && mod360(g.angle) === 180))
      head.push(kw ?? `${round(mod360(g.angle), p)}deg`);
  } else if (g.type === 'radial') {
    if (!min || g.shape !== 'ellipse') head.push(g.shape);
    if (!min || g.size !== 'farthest-corner') head.push(g.size);
    if (!min || g.center.x !== 50 || g.center.y !== 50)
      head.push(`at ${round(g.center.x, p)}% ${round(g.center.y, p)}%`);
  } else {
    if (!min || mod360(g.fromAngle) !== 0)
      head.push(`from ${round(mod360(g.fromAngle), p)}deg`);
    if (!min || g.center.x !== 50 || g.center.y !== 50)
      head.push(`at ${round(g.center.x, p)}% ${round(g.center.y, p)}%`);
  }
  const deg = g.type === 'conic' && o.stopUnit === 'deg' && unit === '%';
  const fmt = (n: number) => (deg ? pos(n * 3.6, 'deg', p) : pos(n, unit, p));
  const items: string[] = [];
  const count = g.stops.length;
  g.stops.forEach((s, i) => {
    const color = formatStopColor(s.color, o);
    const implied =
      min &&
      unit === '%' &&
      ((i === 0 && s.position === 0) ||
        (i === count - 1 && s.position === 100));
    if (s.end !== undefined && s.end !== s.position) {
      if (o.twoPosition !== false)
        items.push(`${color} ${fmt(s.position)} ${fmt(s.end)}`);
      else {
        items.push(`${color} ${fmt(s.position)}`);
        items.push(`${color} ${fmt(s.end)}`);
      }
    } else items.push(implied ? color : `${color} ${fmt(s.position)}`);
    const hint = g.hints[i];
    const next = g.stops[i + 1];
    if (hint !== undefined && next) {
      const from = s.end ?? s.position;
      if (!(Math.abs(hint - (from + next.position) / 2) < 1e-9))
        items.push(fmt(hint));
    }
  });
  const name = `${g.repeating ? 'repeating-' : ''}${g.type}-gradient`;
  return `${name}(${[head.join(' '), ...items].filter(Boolean).join(', ')})`;
}

/* ---------- parsing ---------- */
function splitTop(
  text: string,
  base: number,
): { text: string; offset: number }[] {
  const parts: { text: string; offset: number }[] = [];
  let depth = 0,
    start = 0;
  for (let i = 0; i <= text.length; i++) {
    const ch = text[i];
    if (ch === '(') depth++;
    else if (ch === ')') depth--;
    if ((ch === ',' && depth === 0) || i === text.length) {
      const raw = text.slice(start, i);
      const lead = raw.length - raw.trimStart().length;
      parts.push({ text: raw.trim(), offset: base + start + lead });
      start = i + 1;
    }
  }
  return parts;
}
const words = (text: string, base: number) => {
  const out: { text: string; offset: number }[] = [];
  let depth = 0,
    start = -1;
  for (let i = 0; i <= text.length; i++) {
    const ch = text[i];
    const space = ch === undefined || (/\s/.test(ch) && depth === 0);
    if (!space && start < 0) start = i;
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (space && start >= 0) {
      out.push({ text: text.slice(start, i), offset: base + start });
      start = -1;
    }
  }
  return out;
};
const LENGTH = /^([+-]?(?:\d+\.?\d*|\.\d+))(%|px|deg|turn|grad|rad)?$/i;
const toDeg = (n: number, unit: string) =>
  unit === 'turn'
    ? n * 360
    : unit === 'grad'
      ? n * 0.9
      : unit === 'rad'
        ? (n * 180) / Math.PI
        : n;
const fail = (message: string, offset: number) =>
  ({ ok: false, message, offset }) as const;

/** Parses a CSS gradient string; the first layer of a multi-layer value is used. */
export function parseGradient(
  input: string,
  parseColor: (text: string) => WarColorPickerColor | undefined,
): WarColorPickerGradientParse {
  const text = input.trim();
  const lead = input.indexOf(text);
  const m =
    /^(?:-(?:webkit|moz|o|ms)-)?(repeating-)?(linear|radial|conic)-gradient\(/i.exec(
      text,
    );
  if (!m) return fail('Not a CSS gradient', lead);
  const type = m[2]!.toLowerCase() as WarColorPickerGradientType;
  let depth = 1,
    close = -1;
  for (let i = m[0].length; i < text.length; i++) {
    if (text[i] === '(') depth++;
    else if (text[i] === ')' && --depth === 0) {
      close = i;
      break;
    }
  }
  if (close < 0) return fail('Unclosed parenthesis', lead + text.length);
  const rest = text.slice(close + 1).trim();
  let layers = 1;
  if (rest) {
    if (!rest.startsWith(','))
      return fail('Unexpected text after the gradient', lead + close + 1);
    layers = splitTop(text, lead).length;
  }
  const base = lead + m[0].length;
  const args = splitTop(text.slice(m[0].length, close), base);
  const g = defaultGradient({ h: 0, s: 0, v: 0 }, { h: 0, s: 0, v: 0 });
  g.type = type;
  g.repeating = Boolean(m[1]);
  g.stops = [];
  g.hints = [];
  if (type === 'linear') g.angle = 180;
  const first = args[0]!;
  const isConfig =
    /^(?:[-+.\d]|to\b|in\b|from\b|at\b|circle\b|ellipse\b|closest-|farthest-)/i.test(
      first.text,
    );
  if (isConfig) {
    const w = words(first.text, first.offset);
    for (let i = 0; i < w.length; i++) {
      const word = w[i]!.text.toLowerCase();
      const n = LENGTH.exec(word);
      if (word === 'in') {
        const space = w[++i]?.text.toLowerCase();
        if (
          !space ||
          !/^(srgb|srgb-linear|oklab|oklch|lab|lch|hsl)$/.test(space)
        )
          return fail('Unsupported interpolation space', w[i - 1]!.offset);
        g.space = space as WarColorPickerInterpolationSpace;
        const method = w[i + 1]?.text.toLowerCase();
        if (
          method &&
          /^(shorter|longer|increasing|decreasing)$/.test(method) &&
          w[i + 2]?.text.toLowerCase() === 'hue'
        ) {
          g.hue = method as WarColorPickerHueMethod;
          i += 2;
        }
      } else if (word === 'to' && type === 'linear') {
        const a = w[i + 1]?.text.toLowerCase(),
          b = w[i + 2]?.text.toLowerCase();
        const two =
          a && b && CORNERS[`${a} ${b}`] !== undefined
            ? `${a} ${b}`
            : undefined;
        const key = two ?? a;
        if (!key || CORNERS[key] === undefined)
          return fail('Invalid side or corner', w[i]!.offset);
        g.angle = CORNERS[key]!;
        if (two) g.corner = two;
        i += two ? 2 : 1;
      } else if (n && type === 'linear')
        g.angle = mod360(toDeg(Number(n[1]), (n[2] ?? 'deg').toLowerCase()));
      else if (word === 'from' && type === 'conic') {
        const v = LENGTH.exec(w[++i]?.text ?? '');
        if (!v) return fail('Invalid from angle', w[i - 1]!.offset);
        g.fromAngle = mod360(
          toDeg(Number(v[1]), (v[2] ?? 'deg').toLowerCase()),
        );
      } else if (word === 'at' && type !== 'linear') {
        const rawX = w[i + 1]?.text.toLowerCase(),
          rawY = w[i + 2]?.text.toLowerCase();
        const axis = (v: string | undefined, vertical: boolean) => {
          if (v === 'center') return 50;
          if (v === (vertical ? 'top' : 'left')) return 0;
          if (v === (vertical ? 'bottom' : 'right')) return 100;
          const x = LENGTH.exec(v ?? '');
          return x && x[2] === '%' ? Number(x[1]) : undefined;
        };
        const kw = ['top', 'bottom'];
        const swap = rawX !== undefined && kw.includes(rawX);
        const x = axis(swap ? rawY : rawX, false),
          y = axis(swap ? rawX : (rawY ?? 'center'), true);
        if (x === undefined || y === undefined)
          return fail('Invalid center', w[i]!.offset);
        g.center = { x, y };
        i +=
          rawY !== undefined && axis(rawY, swap ? false : true) !== undefined
            ? 2
            : 1;
      } else if (type === 'radial' && (word === 'circle' || word === 'ellipse'))
        g.shape = word;
      else if (
        type === 'radial' &&
        /^(closest|farthest)-(side|corner)$/.test(word)
      )
        g.size = word;
      else if (type === 'radial' && n && n[2] && n[2] !== '%') {
        const second =
          w[i + 1] && LENGTH.test(w[i + 1]!.text) ? w[++i]!.text : '';
        g.size = [word, second].filter(Boolean).join(' ');
      } else return fail(`Unexpected "${w[i]!.text}"`, w[i]!.offset);
    }
    args.shift();
  }
  if (args.length < 2)
    return fail('A gradient needs at least two color stops', first.offset);
  const raw: { color: Full; positions: { n: number; unit: string }[] }[] = [];
  const rawHints: { n: number; unit: string; after: number }[] = [];
  for (const arg of args) {
    if (/\b(calc|var|env)\(/i.test(arg.text))
      return fail('calc(), var() and env() are not supported', arg.offset);
    const only = LENGTH.exec(arg.text);
    if (only) {
      if (raw.length === 0)
        return fail('A hint needs a stop before it', arg.offset);
      rawHints.push({
        n: Number(only[1]),
        unit: only[2] ?? '',
        after: raw.length - 1,
      });
      continue;
    }
    const w = words(arg.text, arg.offset);
    const positions: { n: number; unit: string }[] = [];
    while (w.length > 1 && positions.length < 2) {
      const l = LENGTH.exec(w[w.length - 1]!.text);
      if (!l) break;
      positions.unshift({ n: Number(l[1]), unit: (l[2] ?? '').toLowerCase() });
      w.pop();
    }
    const colorText = arg.text.slice(
      0,
      w.length
        ? w[w.length - 1]!.offset + w[w.length - 1]!.text.length - arg.offset
        : 0,
    );
    const color = parseColor(colorText);
    if (!color) return fail(`Invalid color "${colorText}"`, arg.offset);
    raw.push({ color: normalize(color), positions });
  }
  if (raw.length < 2)
    return fail('A gradient needs at least two color stops', first.offset);
  const units = new Set(
    [...raw.flatMap((r) => r.positions), ...rawHints].map((p) =>
      p.unit === '' && p.n === 0 ? '%' : p.unit,
    ),
  );
  units.delete('');
  const kind = (u: string) => (u === 'px' ? 'px' : '%');
  const kinds = new Set([...units].map(kind));
  if (kinds.size > 1)
    return fail('Mixed position units are not supported', first.offset);
  g.unit = kinds.has('px') ? 'px' : '%';
  const conv = (p: { n: number; unit: string }) =>
    p.unit === 'deg'
      ? p.n / 3.6
      : p.unit === 'turn'
        ? p.n * 100
        : p.unit === 'grad'
          ? p.n / 4
          : p.n;
  const stops: WarColorPickerGradientStop[] = raw.map((r) =>
    makeStop(r.color, NaN, {
      ...(r.positions[1] ? { end: conv(r.positions[1]) } : {}),
    }),
  );
  raw.forEach((r, i) => {
    if (r.positions[0]) stops[i]!.position = conv(r.positions[0]);
  });
  const lastIndex = stops.length - 1;
  if (Number.isNaN(stops[0]!.position)) stops[0]!.position = 0;
  if (Number.isNaN(stops[lastIndex]!.position))
    stops[lastIndex]!.position =
      g.unit === 'px' ? Math.max(stops[0]!.position, 100) : 100;
  let run = stops[0]!.end ?? stops[0]!.position;
  for (let i = 1; i < stops.length; i++) {
    const s = stops[i]!;
    if (!Number.isNaN(s.position)) {
      if (s.position < run) s.position = run;
      if (s.end !== undefined && s.end < s.position) s.end = s.position;
      run = s.end ?? s.position;
      continue;
    }
    let j = i;
    while (Number.isNaN(stops[j]!.position)) j++;
    const from = run,
      to = stops[j]!.position < from ? from : stops[j]!.position;
    for (let k = i; k < j; k++)
      stops[k]!.position = from + ((to - from) * (k - i + 1)) / (j - i + 1);
    i = j - 1;
  }
  g.stops = stops;
  g.hints = stops.slice(1).map(() => undefined);
  for (const h of rawHints) g.hints[h.after] = conv(h);
  return { ok: true, gradient: g, layers };
}

/* ---------- contrast over a gradient ---------- */
export interface WarColorPickerGradientContrast {
  min: number;
  max: number;
  /** Gradient position (0..1) where the minimum occurs. */
  at: number;
  samples: number;
}
/** Worst-case contrast of text over a gradient: at least 64 samples plus every stop. */
export function gradientContrast(
  foreground: WarColorPickerGradient | Full,
  background: WarColorPickerGradient | Full,
  algorithm: 'wcag2' | 'apca' = 'wcag2',
  backdrop: Full = { h: 0, s: 0, v: 100, a: 1 },
  samples = 64,
): WarColorPickerGradientContrast {
  const range = (x: WarColorPickerGradient | Full) =>
    'stops' in x
      ? ([x.stops[0]!.position, x.stops[x.stops.length - 1]!.position] as const)
      : ([0, 100] as const);
  const at = (x: WarColorPickerGradient | Full, t: number) => {
    if (!('stops' in x)) return x;
    const [lo, hi] = range(x);
    return colorAt(x, lo + (hi - lo) * t);
  };
  const ts = new Set<number>();
  for (let i = 0; i < samples; i++) ts.add(i / (samples - 1));
  for (const x of [foreground, background])
    if ('stops' in x) {
      const [lo, hi] = range(x);
      for (const s of flatStops(x))
        ts.add(hi === lo ? 0 : clampN((s.position - lo) / (hi - lo), 0, 1));
    }
  let min = Infinity,
    max = -Infinity,
    where = 0;
  for (const t of [...ts].sort((a, b) => a - b)) {
    const fg = at(foreground, t),
      bg = at(background, t);
    const r =
      algorithm === 'apca'
        ? Math.abs(apcaContrast(fg, composite(bg, backdrop)))
        : contrastRatio(fg, bg, 'composite', backdrop);
    if (r < min) {
      min = r;
      where = t;
    }
    if (r > max) max = r;
  }
  return { min, max, at: where, samples: ts.size };
}
function composite(c: Full, backdrop: Full): Full {
  const [r, g, b] = rgbUnit(c),
    [br, bg, bb] = rgbUnit(backdrop);
  return normalize(
    fromRgbUnit(
      [
        r * c.a + br * (1 - c.a),
        g * c.a + bg * (1 - c.a),
        b * c.a + bb * (1 - c.a),
      ],
      1,
    ),
  );
}
