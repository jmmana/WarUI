import { describe, expect, it } from 'vitest';
import {
  matchGridBoolean,
  matchGridDuration,
  parseGridDuration,
} from './boolean-duration-filters.js';

describe('boolean and duration filters', () => {
  it('blank handling', () => {
    expect(matchGridBoolean(null, false)).toBe(false);
    expect(matchGridBoolean(null, false, true)).toBe(true);
    expect(matchGridBoolean(true, true)).toBe(true);
  });
  it('parses durations', () => {
    expect(parseGridDuration('1h 30m')).toBe(5400000);
    expect(parseGridDuration('abc')).toBeUndefined();
  });
  it('compares durations', () => {
    expect(matchGridDuration(60000, 'lt', '2m')).toBe(true);
    expect(matchGridDuration(60000, 'gt', '2m')).toBe(false);
    expect(matchGridDuration(1, 'eq', 'x')).toBe(false);
  });
});
