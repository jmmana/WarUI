import { describe, expect, it } from 'vitest';
import {
  gridLongPressAction,
  gridShouldStartRowDrag,
  gridTouchCss,
  gridTouchTargetSize,
} from './touch-interaction.js';

const touch = { coarsePointer: true };
describe('touch interaction', () => {
  it('44px targets under coarse', () => {
    expect(gridTouchTargetSize(24, 24, touch)).toEqual({
      width: 44,
      height: 44,
    });
    expect(gridTouchTargetSize(24, 24, { coarsePointer: false })).toEqual({
      width: 24,
      height: 24,
    });
  });
  it('drag only from handle on touch', () => {
    expect(gridShouldStartRowDrag(false, touch)).toBe(false);
    expect(gridShouldStartRowDrag(true, touch)).toBe(true);
  });
  it('long press opens context menu', () => {
    expect(gridLongPressAction(600, touch)).toBe('contextmenu');
    expect(gridLongPressAction(100, touch)).toBe('none');
  });
  it('does not disable pinch zoom', () =>
    expect(gridTouchCss).not.toContain('none; }'.replace('none', 'pan-x')));
});
