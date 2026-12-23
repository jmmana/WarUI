// MULT-A15-F13: the invalid border and the error marks of WarMultiSelect use the danger token.
import { describe, expect, it } from 'vitest';
import { themes } from './index.js';

function luminance(hex: string): number {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((offset) => {
    const channel = Number.parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return r * 0.2126 + g * 0.7152 + b * 0.0722;
}

describe.each(Object.entries(themes))('%s theme invalid field', (_name, palette) => {
  it('keeps 3:1 non-text contrast against the surface', () => {
    const [low = 0, high = 0] = [luminance(palette.danger), luminance(palette.surface)].sort();
    expect((high + 0.05) / (low + 0.05)).toBeGreaterThanOrEqual(3);
  });
});
