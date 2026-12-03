import { expect, it } from 'vitest';
import {
  gridForcedColorsCss,
  gridForcedColorsMap,
  gridHighContrastCss,
  gridHighContrastPalette,
} from './high-contrast.js';

function luminance(hex: string): number {
  const c = [1, 3, 5].map((o) => {
    const v = Number.parseInt(hex.slice(o, o + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * (c[0] ?? 0) + 0.7152 * (c[1] ?? 0) + 0.0722 * (c[2] ?? 0);
}
const ratio = (a: string, b: string) => {
  const x = luminance(a);
  const y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};
const p = (k: string) => gridHighContrastPalette[k] as string;

it('meets 7:1 for text and 4.5:1 for UI elements', () => {
  expect(
    ratio(p('color-on-surface'), p('color-surface')),
  ).toBeGreaterThanOrEqual(7);
  expect(
    ratio(p('color-on-primary'), p('color-primary')),
  ).toBeGreaterThanOrEqual(7);
  expect(ratio(p('color-on-danger'), p('color-danger'))).toBeGreaterThanOrEqual(
    7,
  );
  expect(ratio(p('color-danger'), p('color-surface'))).toBeGreaterThanOrEqual(
    7,
  );
  expect(ratio(p('color-border'), p('color-surface'))).toBeGreaterThanOrEqual(
    4.5,
  );
  expect(
    ratio(p('color-focus-ring'), p('color-surface')),
  ).toBeGreaterThanOrEqual(4.5);
  expect(parseInt(p('focus-width'), 10)).toBeGreaterThanOrEqual(3);
});

it('gives selection, error and sort a non-color indicator', () => {
  const css = gridHighContrastCss();
  expect(css).toContain('--war-grid-selection-outline-width');
  expect(css).toContain('--war-border-width-strong');
  expect(css).toContain('[aria-selected="true"]{outline');
  expect(css).toContain('border-style:dashed');
  expect(css).toContain('text-decoration:underline');
  for (const state of ['selected', 'error', 'sorted'])
    expect(gridForcedColorsMap[state]?.indicator).toBeTruthy();
});

it('maps states to system colors and keeps icons on currentColor', () => {
  const css = gridForcedColorsCss();
  expect(css.startsWith('@media (forced-colors: active){')).toBe(true);
  expect(css).toContain('Highlight');
  expect(css).toContain('CanvasText');
  expect(css).toContain('fill:currentColor');
  const emulated = gridForcedColorsCss('.x', { emulate: true });
  expect(emulated).not.toContain('@media');
  expect(emulated).toContain('.x :focus-visible');
});
