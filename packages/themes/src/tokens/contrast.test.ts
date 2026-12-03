import { describe, expect, test } from 'vitest';
import { cssVar, scales, themes } from './index.js';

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
  'neutral',
  'disabled',
] as const;
const tones = [
  'primary',
  'neutral',
  'success',
  'warning',
  'danger',
  'info',
] as const;
const controls = ['border', 'focus-ring'] as const;

describe.each(Object.entries(themes))('%s theme contrast', (name, palette) => {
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

  test.each(tones)('meets text contrast for the %s soft container', (tone) => {
    const minimum = name === 'high-contrast' ? 7 : 4.5;
    expect(
      contrast(`on-${tone}-container`, `${tone}-container`),
    ).toBeGreaterThanOrEqual(minimum);
  });

  test('defines every shared token in the theme', () => {
    for (const tone of tones) {
      expect(palette).toHaveProperty(tone);
      expect(palette).toHaveProperty(`on-${tone}`);
      expect(palette).toHaveProperty(`${tone}-container`);
      expect(palette).toHaveProperty(`on-${tone}-container`);
    }
    expect(palette).toHaveProperty('border-subtle');
  });

  test('keeps the subtle border distinct from the surface', () => {
    expect(palette['border-subtle']).not.toBe(palette.surface);
  });
});

test('high-contrast text pairs reach 7:1 for neutral', () => {
  const { neutral, 'on-neutral': onNeutral } = themes['high-contrast'];
  const a = luminance(neutral);
  const b = luminance(onNeutral);
  expect((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)).toBeGreaterThan(7);
});

test('exposes the shared size, radius, font and space tokens', () => {
  expect(scales['radius-full']).toBe('9999px');
  expect(scales['font-size-xs']).toBe('0.75rem');
  expect(scales['space-2xs']).toBe('0.125rem');
});

test('indicator sizes form a strictly increasing scale', () => {
  const sizes = ['xs', 'sm', 'md', 'lg', 'xl'].map((size) =>
    Number.parseFloat(
      scales[`indicator-size-${size}` as keyof typeof scales] as string,
    ),
  );
  expect(sizes.every((value) => Number.isFinite(value))).toBe(true);
  expect(sizes).toEqual([...sizes].sort((a, b) => a - b));
  expect(new Set(sizes).size).toBe(5);
  expect(cssVar('indicator-size-md')).toBe('var(--war-indicator-size-md)');
  expect(cssVar('color-border-subtle')).toBe('var(--war-color-border-subtle)');
});

test('returns the CSS reference for a typed token', () => {
  expect(cssVar('color-primary')).toBe('var(--war-color-primary)');
});
