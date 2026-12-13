import { describe, expect, it } from 'vitest';
import { gridAdaptivePopup, gridClosePopup } from './adaptive-popups.js';

describe('adaptive popups', () => {
  it('switches below breakpoint', () => {
    expect(
      gridAdaptivePopup(500, { breakpoint: 640, mode: 'bottomSheet' }),
    ).toEqual({ adaptive: true, mode: 'bottomSheet', minTarget: 44 });
    expect(
      gridAdaptivePopup(900, { breakpoint: 640, mode: 'bottomSheet' }).mode,
    ).toBe('popover');
  });
  it('close keeps state', () =>
    expect(gridClosePopup({ focusedCell: 'B3', scrollTop: 120 })).toEqual({
      restoreFocus: 'B3',
      scrollTop: 120,
    }));
});
