import { describe, expect, it, vi } from 'vitest';
import { clampOverscan, resolveOverscan } from './overscan.js';
import { GridConfigError } from './create-grid.js';

describe('clampOverscan', () => {
  it('passes through valid non-negative integers', () => {
    expect(clampOverscan(0, 'overscanRows', false)).toBe(0);
    expect(clampOverscan(3, 'overscanRows', false)).toBe(3);
    expect(clampOverscan(10, 'overscanRows', false)).toBe(10);
  });

  it('rounds fractional values to the nearest integer', () => {
    expect(clampOverscan(2.4, 'overscanRows', false)).toBe(2);
    expect(clampOverscan(2.6, 'overscanRows', false)).toBe(3);
  });

  it('clamps negative values to 0', () => {
    expect(clampOverscan(-1, 'overscanRows', false)).toBe(0);
    expect(clampOverscan(-100, 'overscanRows', false)).toBe(0);
  });

  it('emits a console.warn in development when clamping occurs', () => {
    const spy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    clampOverscan(-2, 'overscanRows', true);
    expect(spy).toHaveBeenCalledOnce();
    expect(spy.mock.calls[0]![0]).toContain('overscanRows');
    spy.mockRestore();
  });

  it('does not warn in production mode even when clamping', () => {
    const spy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    clampOverscan(-2, 'overscanRows', false);
    expect(spy).not.toHaveBeenCalled();
    spy.mockRestore();
  });

  it('throws GridConfigError for non-finite values', () => {
    expect(() => clampOverscan(Infinity, 'overscanRows', false)).toThrow(GridConfigError);
    expect(() => clampOverscan(NaN, 'overscanRows', false)).toThrow(GridConfigError);
  });
});

describe('resolveOverscan', () => {
  it('symmetric mode gives equal before/after', () => {
    const r = resolveOverscan(3, 'symmetric', 0);
    expect(r.before).toBe(3);
    expect(r.after).toBe(3);
  });

  it('symmetric mode is direction-independent', () => {
    expect(resolveOverscan(3, 'symmetric', 1)).toEqual({ before: 3, after: 3 });
    expect(resolveOverscan(3, 'symmetric', -1)).toEqual({ before: 3, after: 3 });
  });

  it('directional forward: more after than before', () => {
    const { before, after } = resolveOverscan(3, 'directional', 1);
    expect(after).toBeGreaterThan(before);
    expect(before + after).toBe(6); // total = 2 * overscan
  });

  it('directional backward: more before than after', () => {
    const { before, after } = resolveOverscan(3, 'directional', -1);
    expect(before).toBeGreaterThan(after);
    expect(before + after).toBe(6);
  });

  it('directional idle (direction 0) falls back to symmetric', () => {
    const r = resolveOverscan(4, 'directional', 0);
    expect(r.before).toBe(4);
    expect(r.after).toBe(4);
  });

  it('total overscan is 2 * overscan for both modes', () => {
    for (const overscan of [1, 2, 5, 10]) {
      const sym = resolveOverscan(overscan, 'symmetric', 1);
      const dir = resolveOverscan(overscan, 'directional', 1);
      expect(sym.before + sym.after).toBe(overscan * 2);
      expect(dir.before + dir.after).toBe(overscan * 2);
    }
  });

  it('zero overscan produces zero on both sides', () => {
    expect(resolveOverscan(0, 'symmetric', 1)).toEqual({ before: 0, after: 0 });
    expect(resolveOverscan(0, 'directional', 1)).toEqual({ before: 0, after: 0 });
  });
});
