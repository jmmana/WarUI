import { describe, expect, it } from 'vitest';
import { createGridScrollerHost } from './custom-scroller.js';

describe('custom scroller', () => {
  it('hook receives the context and cleanup runs on destroy', () => {
    let cleaned = false;
    const host = createGridScrollerHost((ctx) => {
      ctx.applyScroll(60, 5);
      return () => {
        cleaned = true;
      };
    });
    expect(host.getScroll()).toEqual({ top: 60, left: 5 });
    host.destroy();
    expect(cleaned).toBe(true);
  });
  it('scrollToRow notifies and clamps negatives', () => {
    const seen: number[] = [];
    const host = createGridScrollerHost(() => undefined);
    host.onScroll((p) => seen.push(p.top));
    host.scrollToRow(10);
    expect(seen).toEqual([300]);
    expect(host.getScroll().top).toBe(300);
  });
});
