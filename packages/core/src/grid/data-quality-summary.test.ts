import { describe, expect, it } from 'vitest';
import {
  filterQualityIssues,
  summarizeDataQuality,
} from './data-quality-summary.js';

const rows = [
  { id: 'a', email: 'x@y.z', age: 30 },
  { id: 'a', email: '', age: -1 },
  { id: 'c', email: 'q@y.z', age: 5 },
];
const rules = [
  { field: 'id', unique: true },
  { field: 'email', required: true },
  { field: 'age', validate: (v: unknown) => typeof v === 'number' && v >= 0 },
];

describe('summarizeDataQuality', () => {
  it('counts missing, duplicate and invalid values', () => {
    const s = summarizeDataQuality(rows, rules);
    expect(s.counts).toEqual({ missing: 1, duplicate: 1, invalid: 1 });
    expect(s.rowsWithIssues).toEqual([1]);
    expect(s.score).toBeCloseTo(2 / 3);
  });
  it('filters rows by issue kind', () => {
    const s = summarizeDataQuality(rows, rules);
    expect(filterQualityIssues(s, 'missing')).toEqual([1]);
    expect(filterQualityIssues(s)).toEqual([1]);
  });
  it('scores an empty grid as clean', () => {
    expect(summarizeDataQuality([], rules).score).toBe(1);
  });
});
