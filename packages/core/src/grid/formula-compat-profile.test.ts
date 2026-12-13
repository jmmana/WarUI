import { describe, expect, it } from 'vitest';
import {
  compatAdd,
  getCompatibilityReport,
  gridCompatDifferences,
} from './formula-compat-profile.js';

describe('compatibility profile', () => {
  it('changes only documented behaviour', () => {
    expect(compatAdd(1, 2, 'warui')).toBe(3);
    expect(compatAdd(1, 2, 'spreadsheet')).toBe(3);
    expect(compatAdd(1, '2', 'warui')).toBe('#VALUE!');
    expect(compatAdd(1, '2', 'spreadsheet')).toBe(3);
  });
  it('documents every difference with rationale', () => {
    expect(gridCompatDifferences.every((d) => d.rationale)).toBe(true);
    expect(getCompatibilityReport().split('\n')).toHaveLength(
      gridCompatDifferences.length,
    );
  });
});
