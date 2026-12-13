import { describe, expect, it } from 'vitest';
import { createRendererAdapter } from './renderer-adapter.js';

describe('createRendererAdapter', () => {
  const data = Array.from({ length: 20 }, (_, i) => i);
  it('returns only the requested window', () => {
    const a = createRendererAdapter(() => data);
    a.setViewport(5, 3);
    expect(a.getViewportRows()).toEqual([5, 6, 7]);
  });
  it('clamps a viewport outside the bounds', () => {
    const a = createRendererAdapter(() => data);
    a.setViewport(99, 5);
    expect(a.getViewportRows()).toEqual([19]);
  });
  it('builds 1-based aria props', () => {
    const a = createRendererAdapter(() => data);
    expect(a.ariaPropsFor(0, 2)).toEqual({
      role: 'gridcell',
      'aria-rowindex': 1,
      'aria-colindex': 3,
    });
    expect(a.ariaPropsFor(4).role).toBe('row');
  });
  it('roving focus stays in range', () => {
    const a = createRendererAdapter(() => data);
    expect(a.focusHelpers.next(0, -1)).toBe(0);
    expect(a.focusHelpers.next(19, 1)).toBe(19);
  });
});
