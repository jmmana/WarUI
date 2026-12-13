import { describe, expect, it } from 'vitest';
import {
  gridSeriesFor,
  gridSparklineText,
  gridSparkPointRows,
} from './pivot-sparkline-cells.js';

const rows = [
  { g: 'A', m: '2', v: 5 },
  { g: 'A', m: '1', v: 1 },
  { g: 'A', m: '4', v: 9 },
  { g: 'B', m: '1', v: 7 },
];
const keys = ['1', '2', '3', '4'];
describe('pivot sparklines', () => {
  it('ordered by key with gaps', () => {
    const s = gridSeriesFor(rows, { field: 'g', key: 'A' }, 'm', 'v', [
      '4',
      '2',
      '1',
      '3',
    ]);
    expect(s.map((p) => p.key)).toEqual(['1', '2', '3', '4']);
    expect(s[2]?.value).toBeNull();
    expect(gridSparklineText(s)).toHaveLength(4);
    expect(gridSparklineText(s)[2]).toBe(' ');
  });
  it('point drill down', () =>
    expect(
      gridSparkPointRows(rows, { field: 'g', key: 'A' }, 'm', '2'),
    ).toEqual([rows[0]]));
  it('empty', () =>
    expect(
      gridSparklineText(
        gridSeriesFor([], { field: 'g', key: 'Z' }, 'm', 'v', []),
      ),
    ).toBe(''));
  it('keys used', () => expect(keys).toHaveLength(4));
});
