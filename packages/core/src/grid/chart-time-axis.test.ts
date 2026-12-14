import { describe, expect, it } from 'vitest';
import {
  gridTimeLayout,
  gridTimePosition,
  gridTimeTickLabel,
  gridTimeTicks,
} from './chart-time-axis.js';

const d = (s: string) => Date.parse(s);
describe('time axis', () => {
  it('positions by time not index', () =>
    expect(
      gridTimeLayout([
        [
          { time: d('2024-01-01'), value: 1 },
          { time: d('2024-01-02'), value: 1 },
          { time: d('2024-01-11'), value: 1 },
        ],
      ]).x[0]?.map((n) => Math.round(n * 10) / 10),
    ).toEqual([0, 0.1, 1]));
  it('monthly ticks', () =>
    expect(
      gridTimeTicks(d('2024-01-15'), d('2024-04-02'), 'month'),
    ).toHaveLength(3));
  it('locale labels', () => {
    expect(gridTimeTickLabel(d('2024-03-01'), 'month', 'en-US')).toContain(
      'Mar',
    );
    expect(gridTimeTickLabel(d('2024-03-01'), 'month', 'es')).toContain('mar');
  });
  it('combination charts share scale', () =>
    expect(
      gridTimeLayout([[{ time: 0, value: 1 }], [{ time: 10, value: 1 }]]).x,
    ).toEqual([[0], [1]]));
  it('degenerate range', () => expect(gridTimePosition(5, 5, 5)).toBe(0));
});
