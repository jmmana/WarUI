import { describe, expect, it } from 'vitest';
import { resolveExpression } from './exports.js';

const context = {
  today: '2025-03-14',
  weekStartsOn: 1,
  fiscalStart: 4,
  includeToday: true,
};

describe('resolveExpression', () => {
  it('resolves single days', () => {
    expect(resolveExpression('today', context)).toEqual({
      start: '2025-03-14',
      end: '2025-03-14',
    });
    expect(resolveExpression('yesterday', context)?.start).toBe('2025-03-13');
    expect(resolveExpression('tomorrow', context)?.end).toBe('2025-03-15');
  });

  it('resolves this and previous periods', () => {
    expect(resolveExpression('this:week', context)).toEqual({
      start: '2025-03-10',
      end: '2025-03-16',
    });
    expect(resolveExpression('previous:week', context)?.start).toBe(
      '2025-03-03',
    );
    expect(resolveExpression('this:month', context)).toEqual({
      start: '2025-03-01',
      end: '2025-03-31',
    });
    expect(resolveExpression('previous:month', context)?.end).toBe(
      '2025-02-28',
    );
    expect(resolveExpression('this:quarter', context)?.start).toBe(
      '2025-01-01',
    );
    expect(resolveExpression('previous:year', context)).toEqual({
      start: '2024-01-01',
      end: '2024-12-31',
    });
  });

  it('resolves to-date and fiscal periods', () => {
    expect(resolveExpression('todate:month', context)).toEqual({
      start: '2025-03-01',
      end: '2025-03-14',
    });
    expect(resolveExpression('fiscal:year', context)).toEqual({
      start: '2024-04-01',
      end: '2025-03-31',
    });
    expect(resolveExpression('fiscal:quarter', context)?.start).toBe(
      '2025-01-01',
    );
  });

  it('resolves rolling windows with and without today', () => {
    expect(resolveExpression('last:7:day', context)).toEqual({
      start: '2025-03-08',
      end: '2025-03-14',
    });
    expect(resolveExpression('last:2:week', context)?.start).toBe('2025-03-01');
    expect(
      resolveExpression('last:7:day', { ...context, includeToday: false }),
    ).toEqual({ start: '2025-03-07', end: '2025-03-13' });
    expect(resolveExpression('last:1:month', context)?.start).toBe(
      '2025-02-15',
    );
    expect(resolveExpression('last:1:year', context)?.start).toBe('2024-03-15');
  });

  it('returns undefined for invalid expressions', () => {
    expect(resolveExpression('nonsense', context)).toBeUndefined();
    expect(resolveExpression('last:0:day', context)).toBeUndefined();
    expect(resolveExpression('last:x:day', context)).toBeUndefined();
    expect(resolveExpression('last:3', context)).toBeUndefined();
  });
});
