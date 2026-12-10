import { describe, expect, it } from 'vitest';
import { planMergeValues } from './merge-policy.js';

const grid = [
  ['a', 'b'],
  ['', 'd'],
];
const get = (r: number, c: number) => grid[r]![c];
const range = { top: 0, left: 0, bottom: 1, right: 1 };

describe('merge policy', () => {
  it('keeps the top-left value and clears the hidden ones', () => {
    const plan = planMergeValues(range, get);
    expect(plan.value).toBe('a');
    expect(plan.clears.map((c) => c.oldValue)).toEqual(['b', 'd']);
  });
  it('joins non-empty values', () => {
    expect(planMergeValues(range, get, 'join', ', ').value).toBe('a, b, d');
    expect(planMergeValues(range, () => null, 'join').value).toBe('');
  });
  it('refuses while other cells are non-empty', () => {
    expect(planMergeValues(range, get, 'refuse-if-non-empty')).toEqual({
      ok: false,
      reason: 'non-empty-cells',
      clears: [],
    });
    expect(
      planMergeValues(
        { top: 1, left: 0, bottom: 1, right: 0 },
        get,
        'refuse-if-non-empty',
      ).ok,
    ).toBe(true);
  });
});
