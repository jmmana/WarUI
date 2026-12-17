import { srgbToOklab, rgbUnit, toPolar } from './spaces.js';
import { serializeColor } from './color.js';
import { mod360, round } from './gradient-model.js';
import type { Full, WarColorPickerGradientOutput, WarColorPickerGradient } from './gradient-types.js';
import { isPolar } from './gradient-color-mix.js';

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

export const CORNERS: Record<string, number> = {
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

/** Formats the leading config words of a gradient (space, angle, shape, centre). */
function formatGradientHead(
  g: WarColorPickerGradient,
  o: WarColorPickerGradientOutput,
): string[] {
  const p = o.precision ?? 2,
    min = o.minimal ?? false;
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
  return head;
}


/** The CSS gradient function for a model. */
export function toGradientCSS(
  g: WarColorPickerGradient,
  o: WarColorPickerGradientOutput = {},
): string {
  const p = o.precision ?? 2,
    min = o.minimal ?? false;
  const unit = g.unit;
  const head = formatGradientHead(g, o);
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
