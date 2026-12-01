import { describe, expect, it } from 'vitest';
import {
  computeCollision,
  createPlacementTracker,
  type PopoverPlacement,
} from './collision.js';

const viewport = { width: 800, height: 600 };
const popover = { width: 300, height: 200 };
const anchor = { left: 100, top: 100, width: 200, height: 32 };

describe('computeCollision', () => {
  it('opens below with no collision', () => {
    const r = computeCollision(anchor, popover, viewport);
    expect(r.placement).toBe('bottom');
    expect(r.x).toBe(100);
    expect(r.y).toBe(136);
    expect(r.action).toBe('show');
  });

  it('flips above near the bottom edge', () => {
    const r = computeCollision({ ...anchor, top: 540 }, popover, viewport);
    expect(r.placement).toBe('top');
    expect(r.y).toBe(336);
    expect(r.maxHeight).toBe(528);
  });

  it('flips below near the top edge when the preferred side is top', () => {
    const r = computeCollision({ ...anchor, top: 0 }, popover, viewport, {
      placement: 'top',
    });
    expect(r.placement).toBe('bottom');
  });

  it('does not flip when flip is off', () => {
    const r = computeCollision({ ...anchor, top: 540 }, popover, viewport, {
      flip: false,
    });
    expect(r.placement).toBe('bottom');
    expect(r.maxHeight).toBe(16);
  });

  it('shifts inside the viewport at the right and left edges', () => {
    const right = computeCollision({ ...anchor, left: 700 }, popover, viewport);
    expect(right.x).toBe(492);
    const left = computeCollision({ ...anchor, left: 2 }, popover, viewport);
    expect(left.x).toBe(8);
  });

  it('respects collisionPadding when shifting', () => {
    const r = computeCollision({ ...anchor, left: 700 }, popover, viewport, {
      collisionPadding: 40,
    });
    expect(r.x).toBe(460);
  });

  it('keeps the anchor x when shift is off', () => {
    const r = computeCollision({ ...anchor, left: 700 }, popover, viewport, {
      shift: false,
    });
    expect(r.x).toBe(700);
  });

  it('shrinks the max height when fitViewport is on', () => {
    const r = computeCollision({ ...anchor, top: 450 }, { width: 300, height: 500 }, viewport, {
      flip: false,
    });
    expect(r.maxHeight).toBe(106);
  });

  it('leaves the height alone when fitViewport is off', () => {
    const r = computeCollision(anchor, popover, viewport, { fitViewport: false });
    expect(r.maxHeight).toBeUndefined();
  });

  it('uses the side with more space and shrinks when neither fits', () => {
    const small = { width: 800, height: 300 };
    const tall = { width: 300, height: 400 };
    const stay = computeCollision({ ...anchor, top: 130 }, tall, small);
    expect(stay.placement).toBe('bottom');
    expect(stay.maxHeight).toBe(126);
    expect(stay.y).toBe(166);
    const flipped = computeCollision({ ...anchor, top: 150 }, tall, small);
    expect(flipped.placement).toBe('top');
    expect(flipped.maxHeight).toBe(138);
    expect(flipped.y).toBe(8);
  });

  it('applies the out-of-view policy', () => {
    const away = { ...anchor, top: -100 };
    expect(computeCollision(away, popover, viewport).action).toBe('hide');
    expect(
      computeCollision(away, popover, viewport, { outOfView: 'close' }).action,
    ).toBe('close');
    const kept = computeCollision(away, popover, viewport, { outOfView: 'keep' });
    expect(kept.action).toBe('show');
    expect(kept.anchorOutOfView).toBe(true);
    expect(computeCollision(anchor, popover, viewport).anchorOutOfView).toBe(false);
  });
});

describe('createPlacementTracker', () => {
  it('fires on the first placement and then only on changes', () => {
    const seen: [PopoverPlacement, PopoverPlacement | undefined][] = [];
    const tracker = createPlacementTracker((p, prev) => seen.push([p, prev]));
    expect(tracker.update('bottom')).toBe(true);
    expect(tracker.update('bottom')).toBe(false);
    expect(tracker.update('top')).toBe(true);
    expect(tracker.update('top')).toBe(false);
    expect(seen).toEqual([
      ['bottom', undefined],
      ['top', 'bottom'],
    ]);
    expect(tracker.current).toBe('top');
  });

  it('fires again after reset', () => {
    let count = 0;
    const tracker = createPlacementTracker(() => count++);
    tracker.update('bottom');
    tracker.reset();
    tracker.update('bottom');
    expect(count).toBe(2);
  });
});