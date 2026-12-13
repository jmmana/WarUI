import { describe, expect, it } from 'vitest';
import {
  gridGroupedPerformance,
  gridGroupedPerformanceParity,
} from './grouped-performance.js';

const rows = Array.from({ length: 20000 }, (_, i) => ({
  a: i % 5,
  b: i % 7,
  c: i % 3,
}));
describe('grouped performance', () => {
  it('groups 3 levels within budget and virtualizes', () => {
    const m = gridGroupedPerformance(rows, {
      levels: ['a', 'b', 'c'],
      viewportRows: 20,
      buffer: 2,
    });
    expect(m.groups).toBe(105);
    expect(m.renderedRows).toBe(24);
    expect(m.withinBudget).toBe(true);
  });
  it('worker mode matches main thread', () => {
    expect(gridGroupedPerformanceParity(rows, { levels: ['a', 'b'] })).toBe(
      true,
    );
  });
});
