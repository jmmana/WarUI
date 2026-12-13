import { describe, expect, it } from 'vitest';
import {
  generateStandardDataset,
  standardOperationMarkers,
} from './bench-standard-suite.js';

describe('standard suite', () => {
  it('is deterministic per seed', () => {
    const a = generateStandardDataset(7, 100);
    expect(JSON.stringify(a)).toBe(
      JSON.stringify(generateStandardDataset(7, 100)),
    );
    expect(JSON.stringify(a)).not.toBe(
      JSON.stringify(generateStandardDataset(8, 100)),
    );
  });
  it('has the documented shape', () => {
    const d = generateStandardDataset(1);
    expect(d).toHaveLength(10_000);
    expect(Object.keys(d[0]!)).toHaveLength(20);
    const match = d.filter((r) => r.text === 'match').length;
    expect(match / d.length).toBeGreaterThan(0.08);
    expect(match / d.length).toBeLessThan(0.12);
    expect(new Set(d.map((r) => r.group)).size).toBe(50);
  });
  it('documents every operation', () => {
    expect(Object.keys(standardOperationMarkers)).toEqual([
      'render',
      'sort',
      'filter',
      'group',
      'edit',
    ]);
  });
});
