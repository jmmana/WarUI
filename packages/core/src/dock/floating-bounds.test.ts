import { describe, expect, it } from 'vitest';
import type { DockLayout } from './layout.js';
import {
  captureViewport,
  CASCADE_OFFSET,
  getSavedViewport,
  isTitleBarVisible,
  reconcileFloatingBounds,
  type FloatingWindowBounds,
} from './floating-bounds.js';

const w = (
  id: string,
  x: number,
  y: number,
  width: number,
  height: number,
): FloatingWindowBounds => ({ id, bounds: { x, y, width, height } });

const small = { width: 800, height: 600 };

describe('F21 clamp', () => {
  it('keeps at least minVisiblePx of every title bar inside the container', () => {
    const input = [
      w('a', 1500, 100, 400, 300),
      w('b', -900, -50, 400, 300),
      w('c', 100, 900, 400, 300),
      w('d', 10, 10, 100, 100),
    ];
    const { windows, adjustments, deferred } = reconcileFloatingBounds(input, {
      container: small,
      minVisiblePx: 48,
    });
    expect(deferred).toBe(false);
    for (const win of windows) {
      expect(isTitleBarVisible(win.bounds, small, 48)).toBe(true);
    }
    expect(windows[0]?.bounds).toEqual({ x: 752, y: 100, width: 400, height: 300 });
    expect(windows[1]?.bounds).toEqual({ x: -352, y: 0, width: 400, height: 300 });
    expect(windows[2]?.bounds).toEqual({ x: 100, y: 552, width: 400, height: 300 });
    expect(windows[3]?.bounds).toEqual(input[3]?.bounds);
    expect(adjustments.map((a) => a.id)).toEqual(['a', 'b', 'c']);
    expect(adjustments[0]).toEqual({
      id: 'a',
      original: { x: 1500, y: 100, width: 400, height: 300 },
      adjusted: { x: 752, y: 100, width: 400, height: 300 },
    });
  });

  it('leaves partially off-screen windows that are still reachable', () => {
    const input = [w('a', -300, 10, 400, 300)];
    const { windows, adjustments } = reconcileFloatingBounds(input, { container: small });
    expect(windows[0]?.bounds).toEqual(input[0]?.bounds);
    expect(adjustments).toEqual([]);
  });

  it('is the default strategy', () => {
    const input = [w('a', 1500, 100, 400, 300)];
    expect(reconcileFloatingBounds(input, { container: small }).windows[0]?.bounds.x).toBe(752);
  });

  it('resizes a window larger than the container and keeps the original separately', () => {
    const input = [w('a', 100, 50, 1000, 300)];
    const first = reconcileFloatingBounds(input, {
      container: small,
      preserveOriginalBounds: true,
    });
    expect(first.windows[0]?.bounds).toEqual({ x: 0, y: 50, width: 800, height: 300 });
    expect(first.windows[0]?.originalBounds).toEqual(input[0]?.bounds);

    const back = reconcileFloatingBounds(first.windows, {
      container: { width: 1920, height: 1080 },
      preserveOriginalBounds: true,
    });
    expect(back.windows[0]?.bounds).toEqual(input[0]?.bounds);
    expect(back.windows[0]?.originalBounds).toBeUndefined();
    expect(back.adjustments).toEqual([]);
  });

  it('does not keep originals without preserveOriginalBounds', () => {
    const input = [w('a', 1500, 100, 400, 300)];
    const first = reconcileFloatingBounds(input, { container: small });
    expect(first.windows[0]?.originalBounds).toBeUndefined();
    const second = reconcileFloatingBounds(first.windows, {
      container: { width: 1920, height: 1080 },
    });
    expect(second.windows[0]?.bounds.x).toBe(752);
  });

  it('does not mutate the input and preserves unknown properties', () => {
    const input = [{ ...w('a', 1500, 100, 400, 300), title: 'Inspector' }];
    const snapshot = JSON.stringify(input);
    const { windows } = reconcileFloatingBounds(input, { container: small });
    expect(JSON.stringify(input)).toBe(snapshot);
    expect(windows[0]?.title).toBe('Inspector');
  });

  it('leaves windows with invalid bounds unchanged', () => {
    const input = [w('a', Number.NaN, 0, 10, 10)];
    const { windows, adjustments } = reconcileFloatingBounds(input, { container: small });
    expect(windows[0]?.bounds.x).toBeNaN();
    expect(adjustments).toEqual([]);
  });
});

describe('F21 scale', () => {
  const saved = { width: 1920, height: 1080 };

  it('preserves relative positions in proportion to savedViewport', () => {
    const container = { width: 960, height: 540 };
    const input = [w('a', 960, 540, 480, 270)];
    const { windows } = reconcileFloatingBounds(input, {
      container,
      strategy: 'scale',
      savedViewport: saved,
    });
    expect(windows[0]?.bounds).toEqual({ x: 480, y: 270, width: 240, height: 135 });
    expect((windows[0]?.bounds.x ?? 0) / container.width).toBeCloseTo(960 / saved.width);
    expect((windows[0]?.bounds.y ?? 0) / container.height).toBeCloseTo(540 / saved.height);
  });

  it('falls back to clamp without a savedViewport', () => {
    const input = [w('a', 1500, 100, 400, 300)];
    const scaled = reconcileFloatingBounds(input, { container: small, strategy: 'scale' });
    const clamped = reconcileFloatingBounds(input, { container: small, strategy: 'clamp' });
    expect(scaled.windows).toEqual(clamped.windows);
  });

  it('keeps title bars reachable after scaling', () => {
    const container = { width: 400, height: 225 };
    const input = [w('a', 1500, 120, 380, 320), w('b', 1700, 40, 200, 200)];
    const { windows } = reconcileFloatingBounds(input, {
      container,
      strategy: 'scale',
      savedViewport: saved,
      minVisiblePx: 48,
    });
    for (const win of windows) {
      expect(isTitleBarVisible(win.bounds, container, 48)).toBe(true);
    }
  });
});

describe('F21 cascade and none', () => {
  it('cascades unreachable windows and leaves reachable ones alone', () => {
    const input = [
      w('a', 1500, 50, 400, 300),
      w('ok', 10, 10, 100, 100),
      w('b', 1500, 50, 400, 300),
      w('c', 1500, 50, 400, 300),
    ];
    const { windows } = reconcileFloatingBounds(input, {
      container: small,
      strategy: 'cascade',
    });
    expect(windows[0]?.bounds).toEqual({ x: 0, y: 0, width: 400, height: 300 });
    expect(windows[1]?.bounds).toEqual(input[1]?.bounds);
    expect(windows[2]?.bounds.x).toBe(CASCADE_OFFSET);
    expect(windows[2]?.bounds.y).toBe(CASCADE_OFFSET);
    expect(windows[3]?.bounds.x).toBe(CASCADE_OFFSET * 2);
  });

  it("applies bounds exactly as saved with 'none'", () => {
    const input = [w('a', 5000, -300, 400, 300)];
    const { windows, adjustments, deferred } = reconcileFloatingBounds(input, {
      container: { width: 100, height: 100 },
      strategy: 'none',
    });
    expect(windows).toEqual(input);
    expect(adjustments).toEqual([]);
    expect(deferred).toBe(false);
  });
});

describe('F21 deferred reconciliation', () => {
  it('defers while the container has no area and applies once it is visible', () => {
    const input = [w('a', 1500, 100, 400, 300)];
    const hidden = reconcileFloatingBounds(input, { container: { width: 0, height: 0 } });
    expect(hidden.deferred).toBe(true);
    expect(hidden.windows).toEqual(input);
    expect(hidden.adjustments).toEqual([]);

    const visible = reconcileFloatingBounds(hidden.windows, { container: small });
    expect(visible.deferred).toBe(false);
    expect(visible.windows[0]?.bounds.x).toBe(752);
    expect(visible.adjustments).toHaveLength(1);
  });
});

describe('F21 savedViewport', () => {
  it('captures and reads the viewport without mutating the layout', () => {
    const layout: DockLayout = { root: { type: 'split', children: [] } };
    const snapshot = captureViewport(layout, { width: 1920, height: 1080 });
    expect(layout.savedViewport).toBeUndefined();
    expect(getSavedViewport(snapshot)).toEqual({ width: 1920, height: 1080 });
    expect(getSavedViewport(layout)).toBeUndefined();
    expect(getSavedViewport({ ...layout, savedViewport: { width: 0, height: 5 } })).toBeUndefined();
    expect(getSavedViewport({ ...layout, savedViewport: 'x' })).toBeUndefined();
  });
});