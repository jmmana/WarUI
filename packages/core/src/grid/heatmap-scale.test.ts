import { describe, expect, it } from 'vitest';
import { applyHeat, heatLevel, heatmapCss } from './heatmap-scale.js';

describe('heatmap scale', () => {
  it('buckets values', () => {
    const o = { min: 0, max: 100 };
    expect(heatLevel(0, o)).toBe(0);
    expect(heatLevel(19, o)).toBe(0);
    expect(heatLevel(20, o)).toBe(1);
    expect(heatLevel(100, o)).toBe(4);
    expect(heatLevel(500, o)).toBe(4);
    expect(heatLevel(-5, o)).toBe(0);
  });
  it('supports reverse, step limits, blanks and flat ranges', () => {
    expect(heatLevel(0, { min: 0, max: 100, reverse: true })).toBe(4);
    expect(heatLevel(50, { min: 0, max: 100, steps: 100 })).toBe(6);
    expect(heatLevel(null, { min: 0, max: 1 })).toBeUndefined();
    expect(heatLevel(3, { min: 3, max: 3 })).toBe(0);
  });
  it('builds token based CSS without colour literals', () => {
    const css = heatmapCss('.x', 3);
    expect(css).toContain(
      'color-mix(in srgb, var(--war-color-primary) 27%, transparent)',
    );
    expect(css).toContain('forced-colors');
    expect(css).not.toMatch(/#[0-9a-f]{3,6}|rgb\(/i);
  });
  it('tags cells', () => {
    const cell = document.createElement('div');
    applyHeat(cell, 75, { min: 0, max: 100 });
    expect(cell.dataset.heat).toBe('3');
    expect(cell.getAttribute('aria-description')).toBe('level 4 of 5');
    applyHeat(cell, null, { min: 0, max: 100 });
    expect(cell.dataset.heat).toBeUndefined();
  });
});
