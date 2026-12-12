import { describe, expect, it } from 'vitest';
import {
  closeOnBack,
  densityForPointer,
  fromNativeSelect,
  inEdgeZone,
  isTap,
  keyboardInset,
  nearestSnap,
  needsDismissConfirm,
  shouldDismissSwipe,
  toNativeSelect,
} from './select-touch.js';

describe('WarSelect touch behaviour', () => {
  it('SELE-A19-F02 density follows the pointer and can be overridden', () => {
    expect(densityForPointer(true)).toBe('comfortable');
    expect(densityForPointer(false)).toBe('compact');
    expect(densityForPointer(true, 'compact')).toBe('compact');
  });

  it('SELE-A19-F03 tells taps from scrolls', () => {
    expect(isTap({ x: 0, y: 0, time: 0 }, { x: 2, y: 3, time: 100 })).toBe(
      true,
    );
    expect(isTap({ x: 0, y: 0, time: 0 }, { x: 0, y: 40, time: 100 })).toBe(
      false,
    );
  });

  it('SELE-A19-F07 F08 native fallback keeps groups and multiple', () => {
    const select = toNativeSelect(
      [
        { label: 'A', value: 'a', group: 'G' },
        { label: 'B', value: 'b', group: 'G' },
        { label: 'C', value: 'c' },
      ],
      ['a', 'c'],
      true,
    );
    expect(select.querySelectorAll('optgroup')).toHaveLength(1);
    expect(fromNativeSelect(select)).toEqual(['a', 'c']);
  });

  it('SELE-A19-F11 F13 F14 F17 F24 sheet maths', () => {
    expect(keyboardInset({ height: 400, offsetTop: 0 }, 800)).toBe(400);
    expect(shouldDismissSwipe(200, 1000, 500)).toBe(true);
    expect(shouldDismissSwipe(20, 1000, 500)).toBe(false);
    expect(needsDismissConfirm(['a'], [])).toBe(true);
    expect(nearestSnap(300, 600)).toBe(0.5);
    expect(inEdgeZone(5, 400)).toBe(true);
  });

  it('SELE-A19-F15 Back closes the picker', () => {
    let closed = 0;
    const stop = closeOnBack(() => closed++);
    dispatchEvent(new PopStateEvent('popstate'));
    expect(closed).toBe(1);
    stop();
  });
});
