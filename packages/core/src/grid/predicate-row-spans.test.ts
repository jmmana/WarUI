import { describe, expect, it } from 'vitest';
import {
  computeGridRowSpans,
  getGridSpanAnchor,
} from './predicate-row-spans.js';

describe('row spans', () => {
  const rows = ['a', 'a', 'b', null, 'a'];
  it('merges equal neighbours', () => {
    expect(computeGridRowSpans(rows, (x, y) => x === y)).toEqual([
      { anchor: 0, span: 2 },
      { anchor: 2, span: 1 },
      { anchor: 3, span: 1 },
      { anchor: 4, span: 1 },
    ]);
  });
  it('lets null cells join the span when allowed', () => {
    const s = computeGridRowSpans(
      rows,
      (x, y) => x === y,
      true,
      (r) => r === null,
    );
    expect(s[1]).toEqual({ anchor: 2, span: 2 });
    expect(getGridSpanAnchor(s, 3)).toBe(2);
  });
});
