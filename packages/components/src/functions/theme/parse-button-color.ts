import type { RgbaColor } from '../../components/button/button-colors-base.js';
import { parseHexChannel } from './parse-hex-channel.js';
import { parseColorArgs } from './parse-color-args.js';
import { parseNumericAlpha } from './parse-numeric-alpha.js';
import { parseRgbComponent } from './parse-rgb-component.js';
import { parseHueDegrees } from './parse-hue-degrees.js';
import { parsePercent } from './parse-percent.js';
import { computeRgbFromHsl } from './compute-rgb-from-hsl.js';

/** Parses `#rgb`, `#rgba`, `#rrggbb`, `#rrggbbaa`, `rgb(...)`, `rgba(...)`, `hsl(...)`, or `hsla(...)`. */
export function parseButtonColor(input: unknown): RgbaColor | undefined {
  if (typeof input !== 'string') return undefined;
  const trimmed = input.trim();
  if (!trimmed) return undefined;

  if (trimmed.charCodeAt(0) === 35) {
    const body = trimmed.slice(1);
    if (!/^[0-9a-f]+$/i.test(body)) return undefined;
    if (body.length === 3 || body.length === 4) {
      const r = parseHexChannel(body[0]! + body[0]!);
      const g = parseHexChannel(body[1]! + body[1]!);
      const b = parseHexChannel(body[2]! + body[2]!);
      const a =
        body.length === 4 ? parseHexChannel(body[3]! + body[3]!) / 255 : 1;
      return { r, g, b, a };
    }
    if (body.length === 6 || body.length === 8) {
      const r = parseHexChannel(body.slice(0, 2));
      const g = parseHexChannel(body.slice(2, 4));
      const b = parseHexChannel(body.slice(4, 6));
      const a = body.length === 8 ? parseHexChannel(body.slice(6, 8)) / 255 : 1;
      return { r, g, b, a };
    }
    return undefined;
  }

  const lower = trimmed.toLowerCase();
  const open = lower.indexOf('(');
  const close = lower.lastIndexOf(')');
  if (open <= 0 || close !== lower.length - 1) return undefined;
  const fn = lower.slice(0, open).trim();
  const parsed = parseColorArgs(lower.slice(open + 1, close));
  if (!parsed) return undefined;
  const a = parseNumericAlpha(parsed.alpha);
  if (a === undefined) return undefined;

  if (fn === 'rgb' || fn === 'rgba') {
    const r = parseRgbComponent(parsed.parts[0]!);
    const g = parseRgbComponent(parsed.parts[1]!);
    const b = parseRgbComponent(parsed.parts[2]!);
    if (r === undefined || g === undefined || b === undefined) return undefined;
    return { r, g, b, a };
  }

  if (fn === 'hsl' || fn === 'hsla') {
    const h = parseHueDegrees(parsed.parts[0]!);
    const s = parsePercent(parsed.parts[1]!);
    const l = parsePercent(parsed.parts[2]!);
    if (h === undefined || s === undefined || l === undefined) return undefined;
    const [r, g, b] = computeRgbFromHsl(h, s, l);
    return { r, g, b, a };
  }

  return undefined;
}
