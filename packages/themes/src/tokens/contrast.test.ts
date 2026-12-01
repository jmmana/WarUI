import { describe, expect, test } from 'vitest';
import { cssVar, themes } from './index.js';

function luminance(hex: string): number {
  const channels = [1, 3, 5].map((offset) => {
    const channel = Number.parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return channels.reduce(
    (total, channel, index) =>
      total + channel * ([0.2126, 0.7152, 0.0722][index] ?? 0),
    0,
  );
}

const textualSurfaces = [
  'surface',
  'primary',
  'secondary',
  'danger',
  'warning',
  'success',
  'info',
  'disabled',
] as const;
const controls = ['border', 'focus-ring'] as const;

describe.each(Object.entries(themes))('%s theme contrast', (_name, palette) => {
  function contrast(
    foreground: keyof typeof palette,
    background: keyof typeof palette,
  ): number {
    const a = luminance(palette[foreground]);
    const b = luminance(palette[background]);
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  }

  test.each(textualSurfaces)('meets text contrast for %s', (surface) => {
    expect(contrast(`on-${surface}`, surface)).toBeGreaterThanOrEqual(4.5);
  });

  test.each(controls)('meets control contrast for %s on surface', (role) => {
    expect(contrast(role, 'surface')).toBeGreaterThanOrEqual(3);
  });

  // WarMonthView renders dimmed adjacent-month day numbers with the border token (CALE-A02-F04).
  test('dimmed adjacent-day text (border token on surface) meets 3:1', () => {
    expect(contrast('border', 'surface')).toBeGreaterThanOrEqual(3);
  });
});

test('returns the CSS reference for a typed token', () => {
  expect(cssVar('color-primary')).toBe('var(--war-color-primary)');
});