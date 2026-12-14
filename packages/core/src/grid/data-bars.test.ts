import { describe, expect, it } from 'vitest';
import { dataBar, dataBarLabel } from './data-bars.js';

describe('data bars', () => {
  it('grows from the minimum for positive ranges', () => {
    expect(dataBar(25, { min: 0, max: 100 })).toEqual({
      offset: 0,
      width: 25,
      negative: false,
    });
    expect(dataBar(150, { min: 0, max: 100 })).toEqual({
      offset: 0,
      width: 100,
      negative: false,
    });
  });
  it('grows from the zero line when the range crosses zero', () => {
    expect(dataBar(50, { min: -50, max: 50 })).toEqual({
      offset: 50,
      width: 50,
      negative: false,
    });
    expect(dataBar(-25, { min: -50, max: 50 })).toEqual({
      offset: 25,
      width: 25,
      negative: true,
    });
    expect(dataBar(-25, { min: -50, max: 50, zeroBased: false })).toEqual({
      offset: 0,
      width: 25,
      negative: false,
    });
  });
  it('handles blanks and degenerate ranges', () => {
    expect(dataBar(null, { min: 0, max: 10 }).width).toBe(0);
    expect(dataBar(5, { min: 3, max: 3 }).width).toBe(0);
    expect(dataBar(Number.NaN, { min: 0, max: 10 }).width).toBe(0);
  });
  it('labels', () => {
    expect(dataBarLabel(50, { min: 0, max: 200 })).toBe(
      '50 (25% of the range)',
    );
    expect(dataBarLabel(null, { min: 0, max: 1 })).toBe('');
  });
});
