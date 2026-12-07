/** CSS length parsing shared by the WarCalendar sizing modules. Pure, DOM-free. */

export interface ParsedLength {
  readonly value: number;
  readonly unit: string;
}

const LENGTH = /^(\d*\.?\d+)(px|rem|em|%|vh|vw|vmin|vmax|svh|dvh|lvh|ch|cm|mm|in|pt|pc)$/;

/**
 * Parses a number (px) or a CSS length string. Negative, NaN, infinite and
 * unknown-unit values return `null`.
 */
export function parseLength(input: unknown): ParsedLength | null {
  if (typeof input === 'number') {
    return Number.isFinite(input) && input >= 0
      ? { value: input, unit: 'px' }
      : null;
  }
  if (typeof input !== 'string') return null;
  const text = input.trim();
  if (text === '0') return { value: 0, unit: 'px' };
  const match = LENGTH.exec(text);
  if (!match) return null;
  return { value: Number(match[1]), unit: match[2] as string };
}

export function lengthToCss(length: ParsedLength): string {
  return `${length.value}${length.unit}`;
}

/** Converts to px when the unit is absolute or relative to the root font size. */
export function lengthToPx(length: ParsedLength, rem = 16): number | null {
  if (length.unit === 'px') return length.value;
  if (length.unit === 'rem' || length.unit === 'em') return length.value * rem;
  return null;
}
