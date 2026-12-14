import { describe, expect, it } from 'vitest';
import {
  expandCutForMerges,
  expandRangeForMerges,
  nextNavigationStop,
} from './merge-aware-selection.js';

const merges = [
  { top: 1, left: 1, bottom: 2, right: 2 },
  { top: 2, left: 3, bottom: 4, right: 4 },
];

describe('merge-aware selection', () => {
  it('grows a range until it is stable', () => {
    expect(
      expandRangeForMerges({ top: 2, left: 2, bottom: 2, right: 3 }, merges),
    ).toEqual({ top: 1, left: 1, bottom: 4, right: 4 });
    expect(
      expandRangeForMerges({ top: 6, left: 6, bottom: 7, right: 7 }, merges),
    ).toEqual({ top: 6, left: 6, bottom: 7, right: 7 });
  });
  it('deselects the whole merge when a cut touches it', () => {
    const cut = expandCutForMerges({ top: 1, left: 2, bottom: 1, right: 2 }, [
      merges[0]!,
    ]);
    expect(cut).toEqual(merges[0]);
  });
  it('treats a merge as one stop and keeps the entered line', () => {
    const bounds = { rows: 10, columns: 10 };
    expect(
      nextNavigationStop({ row: 1, column: 0 }, 'right', merges, bounds),
    ).toEqual({ row: 1, column: 1 });
    expect(
      nextNavigationStop({ row: 1, column: 1 }, 'right', merges, bounds, {
        row: 5,
        column: 1,
      }),
    ).toEqual({ row: 5, column: 3 });
    expect(
      nextNavigationStop({ row: 1, column: 1 }, 'down', merges, bounds),
    ).toEqual({ row: 3, column: 1 });
    expect(
      nextNavigationStop({ row: 0, column: 0 }, 'up', merges, bounds),
    ).toEqual({ row: 0, column: 0 });
  });
});
