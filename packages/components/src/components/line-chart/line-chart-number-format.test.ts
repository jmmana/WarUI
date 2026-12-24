import { afterEach, describe, expect, it, vi } from 'vitest';
import { formatTick } from './line-chart-scale-math.js';

afterEach(() => vi.restoreAllMocks());

describe('LINE-A03-F26 writing many values', () => {
  it('makes one number format per locale and digits, not one per value', () => {
    const made = vi.spyOn(Intl, 'NumberFormat');
    const texts = [1, 2, 3].map((value) =>
      formatTick(value, 0, [value], 0.001, 'en-GB'),
    );
    expect(texts).toEqual(['1', '2', '3']);
    expect(made).toHaveBeenCalledTimes(1);
    expect(formatTick(1234.5, 0, [], 0.1, 'de-DE')).toBe('1.234,5');
    expect(made).toHaveBeenCalledTimes(2);
  });
});
