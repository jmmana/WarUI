import { describe, expect, it } from 'vitest';
import {
  GRID_SCROLL_CONTAINER_STYLE,
  gridApplyAnchoring,
} from './scroll-anchoring.js';

describe('scroll anchoring', () => {
  it('keeps the anchor row stable after inserts above', () => {
    const deltas: number[] = [];
    const next = gridApplyAnchoring(
      500,
      { firstVisibleId: 'r', screenTop: 10 },
      () => 3 * 30 + 500 + 10,
      (d) => deltas.push(d),
    );
    expect(next).toBe(590);
    expect(deltas).toEqual([90]);
  });
  it('does not anchor at scrollTop 0 by default', () => {
    expect(
      gridApplyAnchoring(0, { firstVisibleId: 'r', screenTop: 0 }, () => 90),
    ).toBe(0);
    expect(
      gridApplyAnchoring(
        0,
        { firstVisibleId: 'r', screenTop: 0 },
        () => 90,
        undefined,
        false,
      ),
    ).toBe(90);
  });
  it('disables native anchoring', () => {
    expect(GRID_SCROLL_CONTAINER_STYLE['overflow-anchor']).toBe('none');
  });
});
