import type { WarColorPickerColor } from './color.js';
import { fail, LENGTH, toDeg, words } from './gradient-parse-text.js';
import type { Full, WarColorPickerGradient, WarColorPickerInterpolationSpace, WarColorPickerHueMethod, WarColorPickerGradientType } from './gradient-types.js';
import { CORNERS } from './gradient-css.js';
import { mod360 } from './gradient-model.js';

export type ParseFail = ReturnType<typeof fail>;

export type RawStop = { color: Full; positions: { n: number; unit: string }[] };

export type RawHint = { n: number; unit: string; after: number };

export type ParseColor = (text: string) => WarColorPickerColor | undefined;


/** Reads the interpolation space and hue method after an `in` word. */
function parseInterpolation(
  g: WarColorPickerGradient,
  w: { text: string; offset: number }[],
  start: number,
): number | ParseFail {
  let i = start;
  const space = w[++i]?.text.toLowerCase();
  if (!space || !/^(srgb|srgb-linear|oklab|oklch|lab|lch|hsl)$/.test(space))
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
  return i;
}


/** Reads the side or corner after a `to` word of a linear gradient. */
function parseCorner(
  g: WarColorPickerGradient,
  w: { text: string; offset: number }[],
  i: number,
): number | ParseFail {
  const a = w[i + 1]?.text.toLowerCase(),
    b = w[i + 2]?.text.toLowerCase();
  const two =
    a && b && CORNERS[`${a} ${b}`] !== undefined ? `${a} ${b}` : undefined;
  const key = two ?? a;
  if (!key || CORNERS[key] === undefined)
    return fail('Invalid side or corner', w[i]!.offset);
  g.angle = CORNERS[key]!;
  if (two) g.corner = two;
  return i + (two ? 2 : 1);
}


/** Reads the start angle after a `from` word of a conic gradient. */
function parseFromAngle(
  g: WarColorPickerGradient,
  w: { text: string; offset: number }[],
  start: number,
): number | ParseFail {
  const i = start + 1;
  const v = LENGTH.exec(w[i]?.text ?? '');
  if (!v) return fail('Invalid from angle', w[i - 1]!.offset);
  g.fromAngle = mod360(toDeg(Number(v[1]), (v[2] ?? 'deg').toLowerCase()));
  return i;
}


/** Resolves one centre coordinate keyword or percentage. */
function resolveCenterAxis(v: string | undefined, vertical: boolean) {
  if (v === 'center') return 50;
  if (v === (vertical ? 'top' : 'left')) return 0;
  if (v === (vertical ? 'bottom' : 'right')) return 100;
  const x = LENGTH.exec(v ?? '');
  return x && x[2] === '%' ? Number(x[1]) : undefined;
}


/** Reads the centre position after an `at` word. */
function parseCenter(
  g: WarColorPickerGradient,
  w: { text: string; offset: number }[],
  i: number,
): number | ParseFail {
  const rawX = w[i + 1]?.text.toLowerCase(),
    rawY = w[i + 2]?.text.toLowerCase();
  const swap = rawX !== undefined && ['top', 'bottom'].includes(rawX);
  const x = resolveCenterAxis(swap ? rawY : rawX, false),
    y = resolveCenterAxis(swap ? rawX : (rawY ?? 'center'), true);
  if (x === undefined || y === undefined)
    return fail('Invalid center', w[i]!.offset);
  g.center = { x, y };
  const hasY =
    rawY !== undefined && resolveCenterAxis(rawY, swap ? false : true) !== undefined;
  return i + (hasY ? 2 : 1);
}


/** Reads a radial shape or size word, or undefined when the word is not one. */
function parseRadialWord(
  g: WarColorPickerGradient,
  w: { text: string; offset: number }[],
  start: number,
): number | undefined {
  let i = start;
  const word = w[i]!.text.toLowerCase();
  const n = LENGTH.exec(word);
  if (word === 'circle' || word === 'ellipse') g.shape = word;
  else if (/^(closest|farthest)-(side|corner)$/.test(word)) g.size = word;
  else if (n && n[2] && n[2] !== '%') {
    const second = w[i + 1] && LENGTH.test(w[i + 1]!.text) ? w[++i]!.text : '';
    g.size = [word, second].filter(Boolean).join(' ');
  } else return undefined;
  return i;
}


/** Applies one config word and returns the index of the last word consumed. */
function parseConfigWord(
  g: WarColorPickerGradient,
  type: WarColorPickerGradientType,
  w: { text: string; offset: number }[],
  i: number,
): number | ParseFail {
  const word = w[i]!.text.toLowerCase();
  const n = LENGTH.exec(word);
  if (word === 'in') return parseInterpolation(g, w, i);
  if (word === 'to' && type === 'linear') return parseCorner(g, w, i);
  if (n && type === 'linear') {
    g.angle = mod360(toDeg(Number(n[1]), (n[2] ?? 'deg').toLowerCase()));
    return i;
  }
  if (word === 'from' && type === 'conic') return parseFromAngle(g, w, i);
  if (word === 'at' && type !== 'linear') return parseCenter(g, w, i);
  const radial = type === 'radial' ? parseRadialWord(g, w, i) : undefined;
  if (radial !== undefined) return radial;
  return fail(`Unexpected "${w[i]!.text}"`, w[i]!.offset);
}


/** Applies the leading config argument (angle, shape, centre, space). */
export function parseConfigArgument(
  g: WarColorPickerGradient,
  type: WarColorPickerGradientType,
  first: { text: string; offset: number },
): ParseFail | undefined {
  const w = words(first.text, first.offset);
  for (let i = 0; i < w.length; i++) {
    const next = parseConfigWord(g, type, w, i);
    if (typeof next !== 'number') return next;
    i = next;
  }
  return undefined;
}
