import { expect, it, vi } from 'vitest';
import { GridConfigError } from './create-grid.js';
import {
  contrastRatio,
  createTokenOverrides,
  gridAccentCss,
  gridTokenClassification,
  isValidTokenValue,
  meetsContrast,
} from './token-overrides.js';

it('applies an override only to its scope', () => {
  const zone = document.createElement('div');
  const other = document.createElement('div');
  const o = createTokenOverrides(zone, { development: false });
  expect(o.set('--war-color-accent', '#c2410c')).toBe(true);
  expect(zone.style.getPropertyValue('--war-color-accent')).toBe('#c2410c');
  expect(other.style.getPropertyValue('--war-color-accent')).toBe('');
  expect(o.toCss('.brand-zone')).toBe(
    '.brand-zone {\n  --war-color-accent: #c2410c;\n}',
  );
  o.clear();
  expect(zone.style.getPropertyValue('--war-color-accent')).toBe('');
});

it('falls back to the default and warns for invalid values', () => {
  const el = document.createElement('div');
  const warn = vi.fn();
  const o = createTokenOverrides(el, { development: true, onWarning: warn });
  o.set('--war-color-accent', '#123456');
  expect(o.set('--war-color-accent', 'not-a-color')).toBe(false);
  expect(el.style.getPropertyValue('--war-color-accent')).toBe('');
  expect(warn).toHaveBeenCalledOnce();
  const quiet = vi.fn();
  createTokenOverrides(el, { development: false, onWarning: quiet }).set(
    '--war-color-accent',
    '',
  );
  expect(quiet).not.toHaveBeenCalled();
  expect(() => o.set('color', 'red')).toThrow(GridConfigError);
});

it('validates values and rejects injection', () => {
  expect(isValidTokenValue('--war-color-accent', '#abc')).toBe(true);
  expect(isValidTokenValue('--war-color-accent', 'red; color: blue')).toBe(
    false,
  );
  expect(isValidTokenValue('--war-grid-radius', '4px')).toBe(true);
});

it('computes contrast and warns below AA', () => {
  expect(contrastRatio('#000', '#fff')).toBeCloseTo(21, 0);
  expect(meetsContrast('#cccccc', '#ffffff')).toBe(false);
  expect(meetsContrast('oklch(50% 0.1 20)', '#ffffff')).toBe(true);
});

it('derives tokens without redefining base tokens', () => {
  const css = gridAccentCss();
  expect(css).toContain('color-mix');
  expect(css).toContain('@supports');
  expect(css).not.toMatch(/--war-grid-header-bg:/);
  expect(css).not.toMatch(/--war-grid-border-color:/);
  expect(gridTokenClassification.base).toContain('--war-color-accent');
  expect(Object.keys(gridTokenClassification.derived)).toContain(
    '--war-grid-selection-bg',
  );
});
