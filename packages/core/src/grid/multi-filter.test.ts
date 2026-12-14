import { describe, expect, it } from 'vitest';
import { createGridMultiFilter } from './multi-filter.js';

describe('multi filter', () => {
  const kids = [
    { id: 'gt', test: (v: unknown) => Number(v) > 5 },
    { id: 'even', test: (v: unknown) => Number(v) % 2 === 0 },
  ];
  it('and / or', () => {
    expect(createGridMultiFilter(kids, 'and').test(8)).toBe(true);
    expect(createGridMultiFilter(kids, 'and').test(7)).toBe(false);
    expect(createGridMultiFilter(kids, 'or').test(7)).toBe(true);
  });
  it('disabled children are skipped', () => {
    const f = createGridMultiFilter(kids, 'and');
    f.setEnabled('even', false);
    expect(f.test(7)).toBe(true);
    f.setEnabled('gt', false);
    expect(f.test(1)).toBe(true);
  });
});
