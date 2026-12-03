import { expect, it, vi } from 'vitest';
import { GridConfigError } from './create-grid.js';
import {
  anchorScrollTop,
  createGridDensity,
  gridDensityTokens,
} from './density.js';

it('maps densities to documented heights and target sizes', () => {
  expect(Object.values(gridDensityTokens).map((t) => t.rowHeight)).toEqual([
    28, 36, 48,
  ]);
  expect(gridDensityTokens.compact.controlSize).toBeGreaterThanOrEqual(24);
  expect(gridDensityTokens.comfortable.controlSize).toBeGreaterThanOrEqual(44);
});

it('sets attribute and tokens, fires once and leaves theme alone', () => {
  const host = document.createElement('div');
  host.setAttribute('data-war-theme', 'dark');
  const spy = vi.fn();
  const dom = vi.fn();
  host.addEventListener('densitychange', dom);
  const d = createGridDensity(host, { onDensityChange: spy });
  expect(host.getAttribute('data-war-density')).toBe('normal');
  expect(host.style.getPropertyValue('--war-grid-row-height')).toBe('36px');
  d.setDensity('compact');
  d.setDensity('compact');
  expect(spy).toHaveBeenCalledOnce();
  expect(spy).toHaveBeenCalledWith({ previous: 'normal', next: 'compact' });
  expect(dom).toHaveBeenCalledOnce();
  expect(host.style.getPropertyValue('--war-grid-row-height')).toBe('28px');
  expect(host.style.getPropertyValue('--war-grid-cell-padding-inline')).toBe(
    '8px',
  );
  expect(host.getAttribute('data-war-theme')).toBe('dark');
  d.dispose();
  expect(host.hasAttribute('data-war-density')).toBe(false);
});

it('rejects invalid densities', () => {
  const host = document.createElement('div');
  expect(() => createGridDensity(host, { density: 'x' as never })).toThrow(
    GridConfigError,
  );
  expect(() => createGridDensity(host).setDensity('x' as never)).toThrow(
    GridConfigError,
  );
});

it('keeps the first visible row after a height change', () => {
  const old = 5000 * 36 + 10;
  for (const h of [28, 48, 36]) {
    const next = anchorScrollTop(old, 36, h);
    expect(Math.floor(next / h)).toBe(5000);
  }
  expect(() => anchorScrollTop(-1, 36, 28)).toThrow(RangeError);
});
