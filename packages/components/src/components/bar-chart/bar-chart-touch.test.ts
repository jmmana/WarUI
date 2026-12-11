import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  TouchGesture,
  nearestBar,
  type TouchAction,
  type WarBarChartTouch,
} from './bar-chart-touch.js';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const setup = (config: WarBarChartTouch) => {
  const actions: TouchAction[] = [];
  const g = new TouchGesture(
    {
      pick: (x) => (x < 100 ? 'a' : x < 200 ? 'b' : undefined),
      act: (a) => actions.push(a),
    },
    () => config,
  );
  return { g, actions };
};
const tap = (g: TouchGesture, x: number, held = 50) => {
  g.down(x, 10, 0);
  g.up(x, 10, held);
};

describe('tap modes', () => {
  it('hoverThenClick: first tap shows, second tap on the same bar clicks', () => {
    const { g, actions } = setup({});
    tap(g, 20);
    tap(g, 20);
    expect(actions.map((a) => a.type)).toEqual(['hover', 'click']);
    tap(g, 20);
    tap(g, 150);
    expect(actions.slice(2).map((a) => a.type)).toEqual(['hover', 'hover']);
  });
  it('click mode clicks on the first tap and empty space clears', () => {
    const { g, actions } = setup({ tapMode: 'click' });
    tap(g, 20);
    tap(g, 500);
    expect(actions.map((a) => a.type)).toEqual(['click', 'clear']);
  });
});

describe('scroll tolerance', () => {
  it('a drag beyond the tolerance is a scroll, not a tap', () => {
    const { g, actions } = setup({ scrollTolerancePx: 10 });
    g.down(20, 10, 0);
    g.move(20, 40);
    g.up(20, 40, 80);
    expect(actions).toEqual([]);
    g.down(20, 10, 0);
    g.move(24, 12);
    g.up(24, 12, 80);
    expect(actions.map((a) => a.type)).toEqual(['hover']);
  });
});

describe('long press and scrub', () => {
  it('long press shows the tooltip after the hold and does not click on release', () => {
    const { g, actions } = setup({ mode: 'longPress', longPressMs: 300 });
    g.down(20, 10, 0);
    vi.advanceTimersByTime(299);
    expect(actions).toEqual([]);
    vi.advanceTimersByTime(2);
    expect(actions).toEqual([
      { type: 'hover', x: 20, y: 10, reason: 'longpress' },
    ]);
    g.up(20, 10, 400);
    expect(actions).toHaveLength(1);
  });
  it('long press cancelled by moving, and a short press clicks', () => {
    const { g, actions } = setup({ mode: 'longPress', longPressMs: 300 });
    g.down(20, 10, 0);
    g.move(20, 60);
    vi.advanceTimersByTime(500);
    expect(actions).toEqual([]);
    tap(g, 20, 100);
    expect(actions.map((a) => a.type)).toEqual(['click']);
  });
  it('scrub follows the finger and clears on release; reports scroll blocking', () => {
    const { g, actions } = setup({ mode: 'scrub' });
    g.down(20, 10);
    g.move(120, 10);
    g.up(120, 10);
    expect(actions.map((a) => a.type)).toEqual(['hover', 'hover', 'clear']);
    expect(g.blocksScroll).toBe(true);
    expect(
      setup({ mode: 'scrub', preventScrollWhileScrubbing: false }).g
        .blocksScroll,
    ).toBe(false);
  });
});

describe('minimum hit size', () => {
  const bars = [
    { x: 10, y: 0, width: 2, height: 50, id: 'thin' },
    { x: 40, y: 0, width: 20, height: 50, id: 'wide' },
  ];
  it('thin bars are picked inside the minimum target', () => {
    expect(nearestBar(bars, 20, 10, 0)).toBeUndefined();
    expect(nearestBar(bars, 20, 10, 24)?.id).toBe('thin');
    expect(nearestBar(bars, 50, 10, 24)?.id).toBe('wide');
  });
});
