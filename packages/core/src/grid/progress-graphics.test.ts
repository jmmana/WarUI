import { describe, expect, it } from 'vitest';
import { getGridMiniBars, getGridProgress } from './progress-graphics.js';

describe('progress graphics', () => {
  it('clamps to the domain', () => {
    expect(getGridProgress(50).percent).toBe(50);
    expect(getGridProgress(150).ratio).toBe(1);
    expect(getGridProgress(5, [10, 20]).ratio).toBe(0);
    expect(getGridProgress(25, [0, 100], 'ring').dash).toBe('25.0 100');
  });
  it('normalises mini bars', () => {
    expect(getGridMiniBars([1, 2, 4])).toEqual([0.25, 0.5, 1]);
    expect(getGridMiniBars([0, 0])).toEqual([0, 0]);
  });
});
