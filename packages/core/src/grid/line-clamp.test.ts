import { describe, expect, it } from 'vitest';
import { gridClampCell } from './line-clamp.js';

const text = 'alpha beta gamma delta epsilon zeta eta theta iota kappa';
describe('line clamp', () => {
  it('limits lines and shows the indicator', () => {
    const r = gridClampCell(text, 14, 2, 20);
    expect(r.lines).toHaveLength(2);
    expect(r.lines[1]?.endsWith('…')).toBe(true);
    expect(r.height).toBe(40);
  });
  it('recomputes when the width changes', () => {
    expect(gridClampCell(text, 40, 3, 20).clamped).toBe(false);
    expect(gridClampCell(text, 10, 3, 20).clamped).toBe(true);
  });
  it('copy yields the whole value', () => {
    expect(gridClampCell(text, 10, 1, 20).copyValue).toBe(text);
  });
});
