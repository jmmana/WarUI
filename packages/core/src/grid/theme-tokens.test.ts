import { expect, it } from 'vitest';
import { GridConfigError } from './create-grid.js';
import {
  applyGridTheme,
  getComputedTokens,
  gridFallbackCss,
  gridThemeCss,
  gridTokens,
} from './theme-tokens.js';

it('defines grid tokens only as references to global tokens', () => {
  const values = Object.values(gridTokens);
  expect(values.length).toBeGreaterThan(5);
  for (const value of values) expect(value).toMatch(/^var\(--war-/);
  for (const name of Object.keys(gridTokens))
    expect(name).toMatch(/^--war-grid-/);
});

it('keeps color literals out of the grid stylesheet', () => {
  const css = gridThemeCss();
  expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\(/i);
  expect(css).not.toMatch(/\b(red|blue|white|black|gray|grey)\b/i);
  expect(css).toContain('var(--war-grid-focus-ring)');
  expect(gridFallbackCss()).toContain('--war-color-surface');
  expect(gridThemeCss('.x')).toContain('.x{');
});

it('applies and removes the theme without an option', () => {
  const host = document.createElement('div');
  document.body.append(host);
  const off = applyGridTheme(host);
  expect(host.hasAttribute('data-war-grid')).toBe(true);
  expect(host.dataset.warTheme).toBeUndefined();
  off();
  expect(host.hasAttribute('data-war-grid')).toBe(false);
  const dark = applyGridTheme(host, { theme: 'dark' });
  expect(host.dataset.warTheme).toBe('dark');
  dark();
  expect(host.dataset.warTheme).toBeUndefined();
  expect(() => applyGridTheme(host, { theme: 'x' as never })).toThrow(
    GridConfigError,
  );
  host.remove();
});

it('returns a map of every token for a host', () => {
  const host = document.createElement('div');
  document.body.append(host);
  host.style.setProperty('--war-grid-bg', 'tomato');
  const tokens = getComputedTokens(host);
  expect(Object.keys(tokens)).toEqual(Object.keys(gridTokens));
  expect(tokens['--war-grid-bg']).toBe('tomato');
  expect(tokens['--war-grid-fg']).toBe('');
  host.remove();
});
