import { describe, expect, it } from 'vitest';
import {
  gridBooleanAggDisplay,
  gridBooleanAggregate,
  gridBooleanAggResult,
} from './agg-boolean-all-any.js';

describe('boolean aggregates', () => {
  it('handles true, false, null', () => {
    expect(gridBooleanAggregate([true, null, true], 'all')).toBe(true);
    expect(gridBooleanAggregate([true, false], 'all')).toBe(false);
    expect(gridBooleanAggregate([false, null], 'any')).toBe(false);
    expect(gridBooleanAggregate([null], 'any')).toBeNull();
  });
  it('incremental state', () => {
    const s = { trues: 1, falses: 1 };
    expect(gridBooleanAggResult(s, 'all')).toBe(false);
    s.falses -= 1;
    expect(gridBooleanAggResult(s, 'all')).toBe(true);
  });
  it('display', () => expect(gridBooleanAggDisplay(null)).toBe(''));
});
