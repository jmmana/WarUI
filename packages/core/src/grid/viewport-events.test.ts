import { describe, expect, it } from 'vitest';
import { GridViewportTracker } from './viewport-events.js';

describe('viewport tracker', () => {
  it('rendered range includes overscan, visible does not', () => {
    const t = new GridViewportTracker(30, 300, 1000, 5);
    expect(t.getVisibleRange(600)).toEqual({ first: 20, last: 29 });
    expect(t.getRenderedRange(600)).toEqual({ first: 15, last: 34 });
  });
  it('emits at most one event per frame and a settled one', () => {
    const t = new GridViewportTracker(30, 300, 1000);
    t.scroll(100, 16);
    t.scroll(200, 32);
    t.scroll(300, 48);
    t.frame();
    expect(t.events).toHaveLength(1);
    t.settle();
    expect(t.events).toHaveLength(2);
    expect(t.events[1]).toMatchObject({ velocity: 0, settled: true });
  });
  it('reports direction', () => {
    const t = new GridViewportTracker(30, 300, 1000);
    t.scroll(500, 16);
    t.frame();
    t.scroll(400, 32);
    t.frame();
    expect(t.events.map((e) => e.direction)).toEqual(['down', 'up']);
  });
});
