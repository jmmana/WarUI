import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createHoverHighlight,
  isInSplitterHitArea,
  isSplitterDisabled,
  resizeContainer,
  resizePolicies,
  resizeSplitter,
  resizeSplitterByKey,
  splitterCss,
  splitterGeometry,
  splitterState,
  splitterTokens,
  type SplitPane,
} from './split.js';

const stack = (): SplitPane[] => [
  { id: 'main', size: 120, min: 40 },
  { id: 'console', size: 92, min: 30 },
  { id: 'status', size: 28, fixed: true },
];

const sum = (values: readonly number[]) => values.reduce((a, b) => a + b, 0);

afterEach(() => {
  vi.useRealTimers();
});

describe('F07 fixed and non-resizable panes', () => {
  it('disables splitters next to a fixed pane and keeps others active', () => {
    const panes = stack();
    expect(isSplitterDisabled(panes, 0)).toBe(false);
    expect(isSplitterDisabled(panes, 1)).toBe(true);
    expect(isSplitterDisabled(panes, 5)).toBe(true);
  });

  it('exposes aria-disabled, no resize cursor and tab order for disabled splitters', () => {
    const panes = stack();
    expect(splitterState(panes, 1, {}, 'vertical')).toEqual({
      disabled: true,
      ariaDisabled: 'true',
      tabIndex: -1,
      cursor: 'default',
    });
    expect(splitterState(panes, 1, { focusableWhenDisabled: true }).tabIndex).toBe(0);
    expect(splitterState(panes, 1, { focusableWhenDisabled: true }).ariaDisabled).toBe('true');
    expect(splitterState(panes, 0, {}, 'vertical')).toMatchObject({
      disabled: false,
      ariaDisabled: undefined,
      tabIndex: 0,
      cursor: 'row-resize',
    });
    expect(splitterState(panes, 0).cursor).toBe('col-resize');
  });

  it('ignores drags on disabled splitters and clamps active ones', () => {
    const panes = stack();
    expect(resizeSplitter(panes, 1, 20)).toEqual([120, 92, 28]);
    expect(resizeSplitter(panes, 0, 30)).toEqual([150, 62, 28]);
    expect(resizeSplitter(panes, 0, 100)).toEqual([182, 30, 28]);
    expect(resizeSplitter(panes, 0, -500)).toEqual([40, 172, 28]);
    expect(resizeSplitter(panes, 0, Number.NaN)).toEqual([120, 92, 28]);
  });

  it('ignores keyboard input on disabled splitters', () => {
    const panes = stack();
    for (const key of ['ArrowUp', 'ArrowDown', 'Home', 'End']) {
      expect(resizeSplitterByKey(panes, 1, key)).toEqual([120, 92, 28]);
    }
    expect(resizeSplitterByKey(panes, 0, 'ArrowDown', false, { disabled: true })).toEqual([
      120, 92, 28,
    ]);
  });

  it('resizes with the keyboard on active splitters', () => {
    const panes = stack();
    expect(resizeSplitterByKey(panes, 0, 'ArrowDown')).toEqual([130, 82, 28]);
    expect(resizeSplitterByKey(panes, 0, 'ArrowUp')).toEqual([110, 102, 28]);
    expect(resizeSplitterByKey(panes, 0, 'ArrowDown', true)).toEqual([182, 30, 28]);
    expect(resizeSplitterByKey(panes, 0, 'Home')).toEqual([40, 172, 28]);
    expect(resizeSplitterByKey(panes, 0, 'End')).toEqual([182, 30, 28]);
    expect(resizeSplitterByKey(panes, 0, 'x')).toEqual([120, 92, 28]);
  });

  it('a single disabled splitter does not affect the others', () => {
    const panes: SplitPane[] = [{ size: 100 }, { size: 100 }, { size: 100 }];
    expect(resizeSplitter(panes, 0, 10, { disabled: true })).toEqual([100, 100, 100]);
    expect(resizeSplitter(panes, 1, 10)).toEqual([100, 110, 90]);
  });

  it('restores dragging when fixed is toggled off', () => {
    const panes = stack().map((p) => ({ ...p, fixed: false }));
    expect(isSplitterDisabled(panes, 1)).toBe(false);
    expect(resizeSplitter(panes, 1, 10)).toEqual([120, 102, 18]);
  });

  it('re-checks flags on every call, so a mid-drag toggle takes effect', () => {
    const panes = stack().map((p) => ({ ...p, fixed: false }));
    expect(resizeSplitter(panes, 0, 10)).toEqual([130, 82, 28]);
    const locked = panes.map((p, i) => (i === 0 ? { ...p, fixed: true } : p));
    expect(resizeSplitter(locked, 0, 20)).toEqual([120, 92, 28]);
  });

  it('keeps a fixed pane size through container resizes', () => {
    for (const policy of resizePolicies) {
      const result = resizeContainer(stack(), 300, policy);
      expect(result.sizes[2]).toBe(28);
      expect(sum(result.sizes)).toBeCloseTo(300, 9);
    }
  });

  it('resizable:false disables splitters but still absorbs container resizes', () => {
    const panes: SplitPane[] = [{ size: 100, resizable: false }, { size: 100 }];
    expect(isSplitterDisabled(panes, 0)).toBe(true);
    expect(resizeContainer(panes, 250, 'first').sizes).toEqual([250, 100]);
  });

  it('supports a fixed pane of 0px', () => {
    const panes: SplitPane[] = [{ size: 100 }, { size: 0, fixed: true }];
    expect(isSplitterDisabled(panes, 0)).toBe(true);
    expect(resizeContainer(panes, 150, 'last').sizes).toEqual([150, 0]);
  });

  it('reports overflow and changes nothing when every pane is fixed', () => {
    const panes: SplitPane[] = [
      { size: 100, fixed: true },
      { size: 50, fixed: true },
    ];
    const result = resizeContainer(panes, 200, 'proportional');
    expect(result.sizes).toEqual([100, 50]);
    expect(result.delta).toBe(50);
    expect(result.overflow).toBe(50);
  });
});

describe('F08 container-resize policy', () => {
  it('proportional distributes by current size ratio', () => {
    const panes: SplitPane[] = [{ size: 100 }, { size: 300 }];
    const grown = resizeContainer(panes, 800, 'proportional');
    expect(grown.sizes[0]).toBeCloseTo(200, 9);
    expect(grown.sizes[1]).toBeCloseTo(600, 9);
    const shrunk = resizeContainer(grown.sizes.map((size) => ({ size })), 200, 'proportional');
    expect(shrunk.sizes[0]).toBeCloseTo(50, 9);
    expect(shrunk.sizes[1]).toBeCloseTo(150, 9);
    expect(shrunk.previousSize).toBeCloseTo(800, 9);
    expect(shrunk.overflow).toBe(0);
  });

  it('proportional cascades when a pane hits a constraint', () => {
    const panes: SplitPane[] = [
      { size: 200, max: 400 },
      { size: 300 },
      { size: 200, max: 300 },
    ];
    const result = resizeContainer(panes, 1500, 'proportional');
    expect(result.sizes[0]).toBeCloseTo(400, 9);
    expect(result.sizes[2]).toBeCloseTo(300, 9);
    expect(result.sizes[1]).toBeCloseTo(800, 9);
  });

  const editorLayout = (): SplitPane[] => [
    { id: 'left', size: 200, min: 100, resizePriority: 1 },
    { id: 'editor', size: 400, min: 200, max: 450, resizePriority: 0 },
    { id: 'right', size: 200, min: 100, resizePriority: 2 },
  ];

  it('priority absorbs in ascending priority order and cascades', () => {
    expect(resizeContainer(editorLayout(), 700, 'priority').sizes).toEqual([200, 300, 200]);
    expect(resizeContainer(editorLayout(), 500, 'priority').sizes).toEqual([100, 200, 200]);
    expect(resizeContainer(editorLayout(), 900, 'priority').sizes).toEqual([250, 450, 200]);
  });

  it('reports overflow when every pane is at its minimum', () => {
    const result = resizeContainer(editorLayout(), 300, 'priority');
    expect(result.sizes).toEqual([100, 200, 100]);
    expect(result.overflow).toBe(-100);
    expect(resizeContainer(result.sizes.map((size) => ({ size, min: size })), 100).overflow).toBe(
      -100,
    );
  });

  it('breaks priority ties by document order', () => {
    const panes: SplitPane[] = [
      { size: 100, min: 50 },
      { size: 100, min: 50 },
      { size: 100, min: 50 },
    ];
    expect(resizeContainer(panes, 250, 'priority').sizes).toEqual([50, 100, 100]);
  });

  it('first and last absorb in their pane and cascade when constrained', () => {
    const panes: SplitPane[] = [
      { size: 100, min: 80 },
      { size: 100, min: 80 },
      { size: 100, min: 80 },
    ];
    expect(resizeContainer(panes, 250, 'first').sizes).toEqual([80, 80, 90]);
    expect(resizeContainer(panes, 250, 'last').sizes).toEqual([90, 80, 80]);
    expect(resizeContainer(panes, 330, 'last').sizes).toEqual([100, 100, 130]);
    const firstFixed = [{ ...panes[0], size: 100, fixed: true }, ...panes.slice(1)];
    expect(resizeContainer(firstFixed, 330, 'first').sizes).toEqual([100, 130, 100]);
  });

  it('the policy does not influence splitter drags', () => {
    const base: SplitPane[] = [{ size: 100 }, { size: 100 }];
    const prioritized: SplitPane[] = [
      { size: 100, resizePriority: 9 },
      { size: 100, resizePriority: -3 },
    ];
    expect(resizeSplitter(prioritized, 0, 25)).toEqual(resizeSplitter(base, 0, 25));
  });

  it('ignores invalid container sizes and equal sizes', () => {
    const panes: SplitPane[] = [{ size: 100 }, { size: 100 }];
    expect(resizeContainer(panes, Number.NaN).sizes).toEqual([100, 100]);
    expect(resizeContainer(panes, -5).delta).toBe(0);
    expect(resizeContainer(panes, 200, 'priority')).toMatchObject({ delta: 0, overflow: 0 });
  });

  it('does not drift over 1000 random resizes', () => {
    let seed = 12345;
    const random = (): number => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    for (const policy of resizePolicies) {
      let panes: SplitPane[] = [
        { size: 200, min: 100, max: 400 },
        { size: 300, min: 150 },
        { size: 200, min: 100, max: 300, resizePriority: 1 },
      ];
      for (let i = 0; i < 1000; i++) {
        const container = 350 + random() * 1150;
        const result = resizeContainer(panes, container, policy);
        expect(result.overflow).toBe(0);
        expect(Math.abs(sum(result.sizes) - container)).toBeLessThan(1e-6);
        result.sizes.forEach((size, index) => {
          const pane = panes[index];
          expect(size).toBeGreaterThanOrEqual((pane?.min ?? 0) - 1e-9);
          expect(size).toBeLessThanOrEqual((pane?.max ?? Infinity) + 1e-9);
        });
        panes = panes.map((pane, index) => ({ ...pane, size: result.sizes[index] ?? pane.size }));
      }
    }
  });
});

describe('F09 splitter thickness and hit area', () => {
  it('separates layout thickness from the hit area', () => {
    expect(splitterGeometry(1, 8)).toEqual({ size: 1, hitAreaSize: 8, hitOffset: -3.5 });
    expect(splitterGeometry(1, 8).size).toBe(splitterGeometry(1, 24).size);
    expect(splitterGeometry(4, 24).hitAreaSize).toBe(24);
  });

  it('starts a drag anywhere within the hit area centred on the splitter', () => {
    const geometry = splitterGeometry(1, 8);
    expect(isInSplitterHitArea(-3.5, geometry)).toBe(true);
    expect(isInSplitterHitArea(0.5, geometry)).toBe(true);
    expect(isInSplitterHitArea(4.49, geometry)).toBe(true);
    expect(isInSplitterHitArea(4.5, geometry)).toBe(false);
    expect(isInSplitterHitArea(-3.6, geometry)).toBe(false);
  });

  it('allows a visual thickness of 0 with a usable hit area', () => {
    const geometry = splitterGeometry(0, 8);
    expect(geometry).toEqual({ size: 0, hitAreaSize: 8, hitOffset: -4 });
    expect(isInSplitterHitArea(0, geometry)).toBe(true);
    expect(splitterGeometry(0, 0).hitAreaSize).toBe(1);
  });

  it('never makes the hit area smaller than the thickness and sanitizes input', () => {
    expect(splitterGeometry(12, 4)).toEqual({ size: 12, hitAreaSize: 12, hitOffset: 0 });
    expect(splitterGeometry(Number.NaN)).toMatchObject({ size: 4, hitAreaSize: 8 });
    expect(splitterGeometry(-3, 6).size).toBe(0);
  });

  it('highlights after the configured delay and clears on leave', () => {
    vi.useFakeTimers();
    const changes: boolean[] = [];
    const hover = createHoverHighlight(100, (value) => changes.push(value));
    hover.enter();
    vi.advanceTimersByTime(99);
    expect(changes).toEqual([]);
    vi.advanceTimersByTime(1);
    expect(changes).toEqual([true]);
    hover.leave();
    expect(changes).toEqual([true, false]);
  });

  it('does not highlight when the pointer leaves before the delay', () => {
    vi.useFakeTimers();
    const changes: boolean[] = [];
    const hover = createHoverHighlight(() => 100, (value) => changes.push(value));
    hover.enter();
    vi.advanceTimersByTime(50);
    hover.leave();
    vi.advanceTimersByTime(200);
    expect(changes).toEqual([]);
  });

  it('highlights immediately with no delay and dispose cancels silently', () => {
    vi.useFakeTimers();
    const changes: boolean[] = [];
    createHoverHighlight(0, (value) => changes.push(value)).enter();
    expect(changes).toEqual([true]);
    const pending: boolean[] = [];
    const hover = createHoverHighlight(100, (value) => pending.push(value));
    hover.enter();
    hover.dispose();
    vi.advanceTimersByTime(200);
    expect(pending).toEqual([]);
  });

  it('defines state tokens and a forced-colors fallback', () => {
    for (const token of splitterTokens) expect(splitterCss).toContain(token);
    expect(splitterCss).toContain('--war-splitter-color');
    expect(splitterCss).toContain('--war-splitter-hover-color');
    expect(splitterCss).toContain('@media (forced-colors: active)');
    expect(splitterCss).toContain('Highlight');
    expect(splitterCss).toContain(':focus-visible');
  });
});