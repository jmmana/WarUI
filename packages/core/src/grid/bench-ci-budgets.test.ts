import { describe, expect, it } from 'vitest';
import {
  checkBudget,
  shouldRerun,
  validateBudgetRules,
} from './bench-ci-budgets.js';

const rule = {
  metric: 'sort',
  scenario: 'std',
  maxAbsolute: 100,
  maxRelativeRegression: 0.1,
};
describe('ci budgets', () => {
  it('validates rules', () => {
    expect(
      validateBudgetRules([{ metric: 'a', scenario: 's', maxAbsolute: 1 }]),
    ).toEqual([]);
    expect(validateBudgetRules([{}])).toHaveLength(3);
  });
  it('fails absolute, and relative only if significant', () => {
    expect(checkBudget(rule, 120, 100, false)).toBe('fail');
    expect(
      checkBudget({ ...rule, maxAbsolute: undefined }, 130, 100, false),
    ).toBe('pass');
    expect(
      checkBudget({ ...rule, maxAbsolute: undefined }, 130, 100, true),
    ).toBe('fail');
  });
  it('honours unexpired waivers', () => {
    const w = [
      { metric: 'sort', reason: 'known', approver: 'a', expires: '2026-12-31' },
    ];
    expect(checkBudget(rule, 120, 100, false, w, '2026-06-01')).toBe('waived');
    expect(checkBudget(rule, 120, 100, false, w, '2027-01-01')).toBe('fail');
  });
  it('limits reruns', () => {
    expect(shouldRerun(true, 1)).toBe(true);
    expect(shouldRerun(true, 3)).toBe(false);
    expect(shouldRerun(false, 1)).toBe(false);
  });
});
