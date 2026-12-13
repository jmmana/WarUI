import { describe, expect, it } from 'vitest';
import {
  getGridStatThreshold,
  matchGridStatPreset,
} from './statistical-presets.js';

describe('statistical presets', () => {
  const v = [1, 2, 3, 4, 100];
  it('average thresholds', () => {
    expect(getGridStatThreshold(v, 'aboveAverage').min).toBe(22);
    expect(
      matchGridStatPreset(
        100,
        getGridStatThreshold(v, 'aboveAverage'),
        'aboveAverage',
      ),
    ).toBe(true);
  });
  it('quartiles and outliers', () => {
    expect(getGridStatThreshold(v, 'topQuartile').min).toBe(4);
    const t = getGridStatThreshold(
      [10, 11, 10, 12, 11, 10, 11, 90],
      'outliers',
    );
    expect(matchGridStatPreset(90, t, 'outliers')).toBe(true);
    expect(matchGridStatPreset(11, t, 'outliers')).toBe(false);
  });
  it('empty data gives no threshold', () => {
    expect(getGridStatThreshold([], 'aboveAverage')).toEqual({});
  });
});
