import { describe, expect, it } from 'vitest';
import { GridAxisLock } from './axis-lock.js';

describe('axis lock', () => {
  it('vertical-dominant gesture leaves x unchanged', () => {
    const l = new GridAxisLock();
    expect(l.wheel(2, 20)).toEqual({ dx: 0, dy: 20 });
    expect(l.wheel(8, 5)).toEqual({ dx: 0, dy: 5 });
  });
  it('next gesture can lock to x', () => {
    const l = new GridAxisLock();
    l.wheel(1, 30);
    l.endGesture();
    expect(l.wheel(25, 3)).toEqual({ dx: 25, dy: 0 });
  });
  it('disabled allows diagonal', () => {
    expect(new GridAxisLock(false).wheel(7, 9)).toEqual({ dx: 7, dy: 9 });
  });
});
