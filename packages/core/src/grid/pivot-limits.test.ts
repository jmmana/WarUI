import { describe, expect, it } from 'vitest';
import {
  gridCheckPivotLimits,
  gridPivotBenchmarkSpec,
} from './pivot-limits.js';

const rows = Array.from({ length: 100 }, (_, i) => ({ k: `k${i % 20}`, v: i }));
describe('pivot limits', () => {
  it('reports limit name, actual and threshold', () => {
    const r = gridCheckPivotLimits(rows, 'k', 2, {
      maxDistinctKeys: 10,
      maxResultColumns: 30,
    });
    expect(r.ok).toBe(false);
    expect(r.events).toEqual([
      { limit: 'maxDistinctKeys', actual: 20, threshold: 10 },
      { limit: 'maxResultColumns', actual: 40, threshold: 30 },
    ]);
  });
  it('stats', () =>
    expect(gridCheckPivotLimits(rows, 'k', 1, {}).stats).toMatchObject({
      rowCount: 100,
      groupCount: 20,
      resultColumnCount: 20,
    }));
  it('warn mode allows', () =>
    expect(
      gridCheckPivotLimits(rows, 'k', 1, { maxSourceRows: 5, onExceed: 'warn' })
        .ok,
    ).toBe(true));
  it('benchmark spec', () =>
    expect(gridPivotBenchmarkSpec.datasets).toHaveLength(3));
});
