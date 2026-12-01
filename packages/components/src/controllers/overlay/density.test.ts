import { expect, test } from 'vitest';
import {
  MIN_FONT_SIZE,
  TOUCH_TARGET_MIN,
  applyDensity,
  densityTokens,
  paletteDensities,
  visibleRows,
} from './density.js';

test('each density maps to documented row heights', () => {
  expect(paletteDensities.compact.rowHeight).toBe(32);
  expect(paletteDensities.comfortable.rowHeight).toBe(40);
  expect(paletteDensities.spacious.rowHeight).toBe(52);
});

test('text size never drops below 12px, in either mode', () => {
  for (const density of Object.keys(paletteDensities))
    for (const sheet of [false, true])
      expect(densityTokens(density, sheet).fontSize).toBeGreaterThanOrEqual(
        MIN_FONT_SIZE,
      );
});

test('sheet mode keeps compact density at or above the touch minimum', () => {
  const tokens = densityTokens('compact', true);
  expect(tokens.rowHeight).toBeGreaterThanOrEqual(TOUCH_TARGET_MIN);
  expect(tokens.inputHeight).toBeGreaterThanOrEqual(TOUCH_TARGET_MIN);
  expect(densityTokens('compact').rowHeight).toBe(32);
});

test('applyDensity sets the attribute and tokens, and unknown values fall back', () => {
  const root = document.createElement('div');
  applyDensity(root, 'spacious');
  expect(root.dataset.density).toBe('spacious');
  expect(root.style.getPropertyValue('--war-palette-row-height')).toBe('52px');
  applyDensity(root, 'bogus');
  expect(root.dataset.density).toBe('comfortable');
});

test('changing density preserves the query and the active item', () => {
  const root = document.createElement('div');
  root.innerHTML =
    '<input value="open"><ul><li id="a"></li><li id="b" aria-selected="true"></li></ul>';
  const input = root.querySelector('input')!;
  const active = root.querySelector('[aria-selected="true"]');
  input.value = 'open file';
  applyDensity(root, 'compact');
  applyDensity(root, 'spacious');
  expect(input.value).toBe('open file');
  expect(root.querySelector('[aria-selected="true"]')).toBe(active);
});

test('the number of visible rows follows the density', () => {
  expect(visibleRows(320, 'compact')).toBe(10);
  expect(visibleRows(320, 'spacious')).toBe(6);
  expect(visibleRows(-5, 'compact')).toBe(0);
});