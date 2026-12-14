import type { WarColorPickerColor } from './color.js';
import type { WarColorPickerParseResult } from './formats.js';
import type { WarColorPickerEntryReason } from './fields-entry.js';

export interface WarColorPickerTolerantResult {
  color?: WarColorPickerColor;
  /** Detected source format, e.g. hex, rgb or hsl. */
  format?: string;
  /** Distance to the in-gamut colour; above 0 when the text was outside sRGB. */
  distance?: number;
  reason?: WarColorPickerEntryReason;
}
export const MAX_PASTE = 256;
const BARE =
  /^(\d+(?:\.\d+)?)(?:[\s,]+(\d+(?:\.\d+)?)){2}(?:[\s,/]+(\d+(?:\.\d+)?))?%?$/;

/**
 * Reads text pasted or typed into the main field in any supported format.
 * Bare numbers are read as RGB, `0x` prefixes become a hash, and `currentColor`
 * or `var()` are unsupported. Input is cut off at 256 characters.
 */
export function tolerantParse(
  input: string,
  parse: (text: string) => WarColorPickerParseResult | undefined,
  accept?: readonly string[],
): WarColorPickerTolerantResult {
  let text = input.slice(0, MAX_PASTE).trim();
  text = text
    .replace(/;+$/, '')
    .replace(/^(["'])(.*)\1$/, '$2')
    .trim();
  if (text === '') return { reason: 'empty' };
  if (/^currentcolor$/i.test(text) || /\bvar\(/i.test(text))
    return { reason: 'unsupported' };
  text = text.replace(/^0x/i, '#');
  const bare = BARE.exec(text);
  if (bare) {
    const parts = text.split(/[\s,/]+/);
    text =
      parts.length === 4
        ? `rgb(${parts.slice(0, 3).join(' ')} / ${parts[3]})`
        : `rgb(${parts.join(' ')})`;
  }
  const result = parse(text) ?? parse(`#${text}`);
  if (!result) return { reason: 'invalid-hex' };
  const format = String(result.meta.format);
  if (accept && accept.length > 0 && !accept.includes(format))
    return { reason: 'unsupported', format };
  return { color: result.color, format, distance: result.meta.gamutDistance };
}
