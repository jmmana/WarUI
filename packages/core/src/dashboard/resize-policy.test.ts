import { describe, expect, it } from 'vitest';
import {
  dashboardClampCells,
  dashboardCompactVertical,
  dashboardCreateResizeHistory,
  dashboardCreateResizeNotifier,
  dashboardGroupResize,
  dashboardHandleVisibility,
  dashboardKeepAspect,
  dashboardNeighbourReaction,
  dashboardPixelLimitsToCells,
  dashboardResizeDeltaToCells,
  dashboardResizeModifiers,
  dashboardResizeRect,
  dashboardResizeSnap,
  dashboardResizeTo,
  dashboardSnapToEdges,
} from './resize-policy.js';

const box = { x: 2, y: 2, w: 3, h: 2 };
describe('resize-policy', () => {
  it('resizes from any handle', () => {
    expect(dashboardResizeRect(box, 'se', 1, 1)).toEqual({ x: 2, y: 2, w: 4, h: 3 });
    expect(dashboardResizeRect(box, 'nw', -1, -1)).toEqual({ x: 1, y: 1, w: 4, h: 3 });
    expect(dashboardResizeRect(box, 'e', -9, 0).w).toBe(1);
  });
  it('limits and pixels', () => {
    expect(dashboardClampCells({ w: 9, h: 0 }, { maxW: 6 })).toEqual({ w: 6, h: 1 });
    expect(dashboardPixelLimitsToCells({ minWidth: 200 }, { width: 90, height: 60, gapX: 10, gapY: 10 }).minW).toBe(3);
  });
  it('snap, reaction, compaction', () => {
    expect(dashboardResizeSnap(2.4, 'release', 'during')).toBe(2.4);
    expect(dashboardResizeSnap(2.4, 'release', 'release')).toBe(2);
    expect(dashboardNeighbourReaction('push', { static: true }, true)).toBe('reject');
    expect(dashboardNeighbourReaction('swap', {}, true)).toBe('swap');
    const out = dashboardCompactVertical([{ id: 'a', x: 0, y: 5, w: 2, h: 1 }]);
    expect(out[0]!.y).toBe(0);
  });
  it('aspect, modifiers, visibility, edges', () => {
    expect(dashboardKeepAspect({ w: 8, h: 1 }, 2)).toEqual({ w: 8, h: 4 });
    expect(dashboardResizeModifiers(box, { ...box, w: 5 }, { alt: true }).w).toBe(7);
    expect(dashboardHandleVisibility('hover', { touch: true })).toBe(true);
    expect(dashboardSnapToEdges(5.4, [5, 9]).guide).toBe(5);
  });
  it('resizeTo, notifier, history, group, delta', () => {
    expect(dashboardResizeTo({ x: 8, y: 0, w: 2, h: 2 }, { w: 6, h: 2 }, { columns: 12 }).ok).toBe(false);
    const seen: number[] = [];
    const n = dashboardCreateResizeNotifier((s) => seen.push(s.w));
    n({ w: 2, h: 2 });
    expect(n({ w: 2, h: 2 })).toBe(false);
    const h = dashboardCreateResizeHistory<number>();
    h.push(1);
    expect(h.undo(2)).toBe(1);
    expect(h.redo(1)).toBe(2);
    const g = dashboardGroupResize([{ id: 'a', x: 0, y: 0, w: 2, h: 2 }], new Set(['a']), 1, -5);
    expect(g[0]).toMatchObject({ w: 3, h: 1 });
    expect(dashboardResizeDeltaToCells({ x: 100, y: 0 }, { width: 50, height: 50 }, { scale: 0.5, rtl: true }).dx).toBe(-4);
  });
});
