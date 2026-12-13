import { describe, expect, it } from 'vitest';
import { createGridEmptyBaseLayer } from './empty-base-layer.js';

describe('empty base layer', () => {
  it('fills the remaining viewport', () => {
    const l = createGridEmptyBaseLayer({ rowHeight: 25 });
    expect(l.getFillerRowCount(500, 5)).toBe(15);
    expect(l.getFillerRowCount(500, 40)).toBe(0);
  });
  it('can be disabled and notifies', () => {
    const seen: boolean[] = [];
    const l = createGridEmptyBaseLayer({}, (o) => seen.push(o.enabled));
    l.setEnabled(false);
    expect(l.getFillerRowCount(500, 1)).toBe(0);
    l.setOptions({ striped: true });
    expect(seen).toEqual([false, false]);
    expect(l.options.striped).toBe(true);
  });
});
