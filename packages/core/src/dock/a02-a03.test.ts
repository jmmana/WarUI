import { describe, expect, it, vi } from 'vitest';
import {
  activatePaneCancelable,
  applyDoubleClickAction,
  clampSizes,
  closePaneGuarded,
  closePanes,
  collapsePane,
  contextMenuItems,
  createActivationHistory,
  createMruSwitcher,
  createResizeSession,
  distributeContainerResize,
  dragSplitter,
  expandPane,
  formatBadge,
  getTabState,
  hitTestSplitter,
  interpolateSizes,
  keyboardResize,
  layoutRects,
  linkedDrag,
  reorderPane,
  restoreSizes,
  saveSizes,
  setPaneBadge,
  setPaneDirty,
  setPanePinned,
  setTabState,
  shouldAutoCollapse,
  shouldStartResize,
  sizeFrames,
  snapToIncrement,
  snapToPoints,
  splitRects,
  splitterHitSize,
  toPhysicalSizes,
  weightsToSizes,
} from '../index.js';
import type { DockLayout } from '../index.js';

const close = (a: number[], b: number[]) =>
  a.forEach((v, i) => expect(v).toBeCloseTo(b[i] as number, 6));

describe('splits', () => {
  it('drags within constraints', () => {
    close(dragSplitter([0.5, 0.5], 0, 0.1), [0.6, 0.4]);
    close(dragSplitter([0.5, 0.5], 0, 0.4, [{}, { min: 0.3 }]), [0.7, 0.3]);
    close(dragSplitter([0.5, 0.5], 0, 0.4, [{ max: 0.6 }, {}]), [0.6, 0.4]);
    close(dragSplitter([0.5, 0.5], 0, -0.2), [0.3, 0.7]);
    close(dragSplitter([0.5, 0.5], 0, 0.1, [{ fixed: true }, {}]), [0.5, 0.5]);
    close(
      dragSplitter([0.5, 0.5], 0, 0.1, [{}, { resizable: false }]),
      [0.5, 0.5],
    );
    expect(() => dragSplitter([1], 0, 0.1)).toThrow();
  });
  it('pushes neighbours', () => {
    const c = [{}, { min: 0.2 }, { min: 0.2 }];
    close(dragSplitter([0.3, 0.35, 0.35], 0, 0.3, c), [0.45, 0.2, 0.35]);
    close(
      dragSplitter([0.3, 0.35, 0.35], 0, 0.3, c, { overflow: 'push' }),
      [0.6, 0.2, 0.2],
    );
    close(
      dragSplitter(
        [0.35, 0.35, 0.3],
        1,
        -0.3,
        [{ min: 0.2 }, { min: 0.1 }, {}],
        { overflow: 'push' },
      ),
      [0.3, 0.1, 0.6],
    );
  });
  it('weights and clamp', () => {
    close(weightsToSizes([1, 3]), [0.25, 0.75]);
    close(weightsToSizes([0, 0]), [0.5, 0.5]);
    close(clampSizes([0.9, 0.1], [{ max: 0.6 }, { min: 0.1 }]), [6 / 7, 1 / 7]);
  });
  it('computes rects and hit tests', () => {
    const r = splitRects(
      'horizontal',
      { x: 0, y: 0, width: 1010, height: 100 },
      [0.5, 0.5],
      10,
    );
    expect(r.panes[0]!.width).toBe(500);
    expect(r.splitters[0]).toEqual({ x: 500, y: 0, width: 10, height: 100 });
    expect(hitTestSplitter({ x: 497, y: 5 }, r.splitters, 16)).toBe(0);
    expect(hitTestSplitter({ x: 300, y: 5 }, r.splitters, 16)).toBe(-1);
    const rects = layoutRects(
      {
        type: 'split',
        id: 'a',
        orientation: 'vertical',
        sizes: [0.25, 0.75],
        children: [
          { type: 'tabs', id: 'top', panes: [] },
          { type: 'tabs', id: 'bot', panes: [] },
        ],
      },
      { x: 0, y: 0, width: 100, height: 400 },
    );
    expect(rects['bot']).toEqual({ x: 0, y: 100, width: 100, height: 300 });
  });
  it('distributes container resize', () => {
    close(distributeContainerResize([100, 300], 100), [125, 375]);
    expect(
      distributeContainerResize([100, 300], 50, { policy: 'first' }),
    ).toEqual([150, 300]);
    expect(
      distributeContainerResize([100, 300], 50, { policy: 'last' }),
    ).toEqual([100, 350]);
    expect(
      distributeContainerResize([100, 300], 40, {
        policy: 'priority',
        priorities: [0, 2],
      }),
    ).toEqual([100, 340]);
    expect(
      distributeContainerResize([100, 300], -400, {
        policy: 'first',
        min: [20],
      })[0],
    ).toBe(20);
  });
  it('collapses and expands', () => {
    const c = collapsePane([0.2, 0.8], 0);
    close(c.sizes, [0, 1]);
    close(expandPane(c.sizes, 0, c.previous), [0.2, 0.8]);
    close(
      collapsePane([0.2, 0.8], 1, { collapsedSize: 0.05 }).sizes,
      [0.95, 0.05],
    );
    expect(
      shouldAutoCollapse(0.04, { collapsible: true, collapseThreshold: 0.05 }),
    ).toBe(true);
    expect(shouldAutoCollapse(0.04, { collapseThreshold: 0.05 })).toBe(false);
  });
  it('handles keyboard', () => {
    close(
      keyboardResize('ArrowRight', false, [0.5, 0.5], 0).sizes,
      [0.51, 0.49],
    );
    close(keyboardResize('ArrowRight', true, [0.5, 0.5], 0).sizes, [0.6, 0.4]);
    close(
      keyboardResize('ArrowRight', false, [0.5, 0.5], 0, { dir: 'rtl' }).sizes,
      [0.49, 0.51],
    );
    close(
      keyboardResize('ArrowDown', false, [0.5, 0.5], 0, {
        orientation: 'vertical',
      }).sizes,
      [0.51, 0.49],
    );
    close(
      keyboardResize('Home', false, [0.5, 0.5], 0, {
        constraints: [{ min: 0.1 }, {}],
      }).sizes,
      [0.1, 0.9],
    );
    expect(keyboardResize('a', false, [0.5, 0.5], 0).handled).toBe(false);
  });
  it('snaps', () => {
    expect(snapToPoints(0.31, [0.25, 0.3, 0.5], 0.02)).toEqual({
      position: 0.3,
      snappedTo: 0.3,
    });
    expect(snapToPoints(0.4, [0.25], 0.02).snappedTo).toBeNull();
    expect(snapToIncrement(0.37, 0.1)).toBeCloseTo(0.4);
    expect(snapToIncrement(0.37, 0, 0)).toBe(0.37);
  });
  it('runs a resize session: live, ghost, veto, snap', () => {
    const live = createResizeSession({
      sizes: [0.5, 0.5],
      constraints: [{}, { min: 0.2 }],
    });
    const log: string[] = [];
    (['resizeStart', 'resize', 'resizeEnd'] as const).forEach((t) =>
      live.on(t, () => log.push(t)),
    );
    live.start(0);
    close(live.move(0.1), [0.6, 0.4]);
    close(live.getSizes(), [0.6, 0.4]);
    live.end();
    expect(log).toEqual(['resizeStart', 'resize', 'resizeEnd']);
    const ghost = createResizeSession({ sizes: [0.5, 0.5], mode: 'ghost' });
    ghost.start(0);
    ghost.move(0.2);
    close(ghost.getSizes(), [0.5, 0.5]);
    close(ghost.getPreview(), [0.7, 0.3]);
    close(ghost.end(), [0.7, 0.3]);
    const veto = createResizeSession({
      sizes: [0.5, 0.5],
      beforeResize: (e) => e.preventDefault(),
    });
    const rejected = vi.fn();
    veto.on('resizeRejected', rejected);
    veto.start(0);
    veto.move(0.1);
    expect(rejected).toHaveBeenCalled();
    close(veto.getSizes(), [0.5, 0.5]);
    const edit = createResizeSession({
      sizes: [0.5, 0.5],
      beforeResize: (e) => e.setSizes([0.4, 0.6]),
    });
    edit.start(0);
    close(edit.move(0.3), [0.4, 0.6]);
    const snap = createResizeSession({
      sizes: [0.5, 0.5],
      snapPoints: [0.6],
      snapThreshold: 0.03,
    });
    snap.start(0);
    close(snap.move(0.08), [0.6, 0.4]);
    const grid = createResizeSession({
      sizes: [0.5, 0.5],
      snapIncrement: 0.25,
    });
    grid.start(0);
    close(grid.move(0.1), [0.5, 0.5]);
    expect(() => createResizeSession({ sizes: [1, 0] }).move(0.1)).toThrow();
  });
  it('animates sizes', () => {
    close(interpolateSizes([0, 1], [1, 0], 0.5), [0.5, 0.5]);
    const frames = sizeFrames([0.2, 0.8], [0.6, 0.4], {
      duration: 100,
      fps: 50,
    });
    expect(frames).toHaveLength(5);
    close(frames[4]!, [0.6, 0.4]);
    expect(sizeFrames([0.2, 0.8], [0.6, 0.4], { reducedMotion: true })).toEqual(
      [[0.6, 0.4]],
    );
  });
  const layout: DockLayout = {
    root: {
      type: 'split',
      id: 's',
      orientation: 'horizontal',
      sizes: [0.5, 0.5],
      children: [
        { type: 'tabs', id: 'a', panes: [] },
        { type: 'tabs', id: 'b', panes: [] },
      ],
    },
  };
  it('persists sizes', () => {
    const saved = saveSizes(layout);
    expect(saved).toEqual({ s: [0.5, 0.5] });
    expect(restoreSizes(layout, { s: [1, 3] }).layout.root['sizes']).toEqual([
      0.25, 0.75,
    ]);
    expect(restoreSizes(layout, { s: [1], gone: [1] }).skipped).toEqual([
      's',
      'gone',
    ]);
    expect(() =>
      restoreSizes(layout, { gone: [1] }, { strict: true }),
    ).toThrow();
  });
  it('rtl, touch, double click, links', () => {
    expect(toPhysicalSizes([0.2, 0.8], 'rtl')).toEqual([0.8, 0.2]);
    expect(toPhysicalSizes([0.2, 0.8], 'rtl', 'vertical')).toEqual([0.2, 0.8]);
    expect(
      shouldStartResize({
        pointerType: 'touch',
        heldMs: 100,
        touchActivation: 'longPress',
      }),
    ).toBe(false);
    expect(
      shouldStartResize({
        pointerType: 'touch',
        heldMs: 500,
        touchActivation: 'longPress',
      }),
    ).toBe(true);
    expect(
      shouldStartResize({
        pointerType: 'mouse',
        heldMs: 0,
        touchActivation: 'longPress',
      }),
    ).toBe(true);
    expect(splitterHitSize('touch')).toBe(24);
    expect(splitterHitSize('mouse', { hitAreaSize: 10 })).toBe(10);
    close(
      applyDoubleClickAction('equalize', [0.2, 0.8], 0, [0.3, 0.7]),
      [0.5, 0.5],
    );
    close(
      applyDoubleClickAction('reset', [0.2, 0.8], 0, [0.3, 0.7]),
      [0.3, 0.7],
    );
    close(
      applyDoubleClickAction('collapse', [0.2, 0.8], 0, [0.2, 0.8]),
      [0, 1],
    );
    close(
      applyDoubleClickAction('collapse', [0, 1], 0, [0.2, 0.8], {
        collapsed: true,
        previous: 0.2,
      }),
      [0.2, 0.8],
    );
    close(applyDoubleClickAction('none', [0.2, 0.8], 0, []), [0.2, 0.8]);
    const l = linkedDrag(
      { a: [0.5, 0.5], b: [0.3, 0.7] },
      [
        { splitId: 'a', index: 0 },
        { splitId: 'b', index: 0 },
      ],
      0.1,
    );
    close(l['a'] as number[], [0.6, 0.4]);
    close(l['b'] as number[], [0.4, 0.6]);
  });
});

const tabs = (): DockLayout => ({
  root: {
    type: 'tabs',
    id: 'g',
    activePaneId: 'b',
    panes: [
      { id: 'a', kind: 'document', title: 'A' },
      { id: 'b', kind: 'document', title: 'B' },
      { id: 'c', kind: 'document', title: 'C' },
      { id: 'd', kind: 'document', title: 'D' },
    ],
  },
});
const ids = (l: DockLayout) => l.root.panes!.map((p) => p.id);

describe('tabs', () => {
  it('badges', () => {
    expect(formatBadge(120, { max: 99 })).toBe('99+');
    expect(formatBadge('new')).toBe('new');
    const l = setPaneBadge(tabs(), 'g', 'a', { value: 5 });
    expect(l.root.panes![0]!['badge']).toEqual({ value: 5 });
    expect(
      setPaneBadge(l, 'g', 'a', null).root.panes![0]!['badge'],
    ).toBeUndefined();
    expect(() => setPaneBadge(tabs(), 'g', 'zz', null)).toThrow();
  });
  it('guards closing', () => {
    const dirty = setPaneDirty(tabs(), 'g', 'b', true);
    expect(closePaneGuarded(dirty, 'g', 'b').reason).toBe('dirty');
    const ok = closePaneGuarded(dirty, 'g', 'b', { confirmDirty: () => true });
    expect(ok.closed).toBe(true);
    expect(ok.layout.root.activePaneId).toBe('c');
    expect(
      closePaneGuarded(tabs(), 'g', 'a', { beforeClose: () => false }).reason,
    ).toBe('vetoed');
    const locked = tabs();
    locked.root.panes![0]!['closable'] = false;
    expect(closePaneGuarded(locked, 'g', 'a').reason).toBe('not-closable');
  });
  it('pins and reorders', () => {
    const p = setPanePinned(tabs(), 'g', 'c', true);
    expect(ids(p)).toEqual(['c', 'a', 'b', 'd']);
    expect(ids(reorderPane(p, 'g', 'a', 0))).toEqual(['c', 'a', 'b', 'd']);
    expect(ids(reorderPane(p, 'g', 'c', 3))).toEqual(['c', 'a', 'b', 'd']);
    expect(ids(reorderPane(tabs(), 'g', 'd', 1))).toEqual(['a', 'd', 'b', 'c']);
    expect(ids(setPanePinned(p, 'g', 'c', false))).toEqual([
      'c',
      'a',
      'b',
      'd',
    ]);
  });
  it('closes by scope', () => {
    const p = setPanePinned(tabs(), 'g', 'd', true);
    expect(ids(closePanes(p, 'g', 'b', 'others'))).toEqual(['d', 'b']);
    expect(ids(closePanes(tabs(), 'g', 'b', 'right'))).toEqual(['a', 'b']);
    expect(ids(closePanes(tabs(), 'g', 'b', 'left'))).toEqual(['b', 'c', 'd']);
    expect(ids(closePanes(p, 'g', 'b', 'all'))).toEqual(['d']);
    expect(closePanes(p, 'g', 'b', 'all').root.activePaneId).toBe('d');
    expect(
      contextMenuItems(tabs(), 'g', 'd').find((i) => i.id === 'closeRight')!
        .enabled,
    ).toBe(false);
  });
  it('tracks activation history and MRU', () => {
    const h = createActivationHistory({ limit: 3 });
    ['a', 'b', 'c', 'a', 'd'].forEach((x) => h.activate(x));
    expect(h.entries()).toEqual(['d', 'a', 'c']);
    expect(h.nextAfterClose('d', ['a', 'b', 'c'])).toBe('a');
    expect(h.nextAfterClose('d', ['b', 'c', 'd'], 'adjacent')).toBe('c');
    h.remove('a');
    expect(h.nextAfterClose('d', ['a', 'b'])).toBe('a');
    h.clearHistory();
    expect(h.entries()).toEqual([]);
    const m = createMruSwitcher(['a', 'b', 'c']);
    expect(m.next()).toBe('b');
    expect(m.next()).toBe('c');
    expect(m.prev()).toBe('b');
    expect(m.commit()).toBe('b');
    expect(m.order()).toEqual(['b', 'a', 'c']);
  });
  it('cancels activation', async () => {
    const r = await activatePaneCancelable(tabs(), 'g', 'c');
    expect(r.layout.root.activePaneId).toBe('c');
    const blocked = await activatePaneCancelable(tabs(), 'g', 'c', (e) =>
      e.preventDefault(),
    );
    expect(blocked.activated).toBe(false);
    let done = false;
    const waited = await activatePaneCancelable(tabs(), 'g', 'c', (e) =>
      e.waitUntil(
        new Promise<void>((res) =>
          setTimeout(() => {
            done = true;
            res();
          }, 5),
        ),
      ),
    );
    expect(done && waited.activated).toBe(true);
    expect((await activatePaneCancelable(tabs(), 'g', 'zz')).activated).toBe(
      false,
    );
  });
  it('serializes tab state', () => {
    let l = setPanePinned(setPaneDirty(tabs(), 'g', 'a', true), 'g', 'c', true);
    const state = getTabState(l, 'g', { include: ['dirty'] });
    expect(state).toEqual({
      order: ['c', 'a', 'b', 'd'],
      active: 'b',
      pinned: ['c'],
      dirty: ['a'],
    });
    l = setTabState(tabs(), 'g', {
      order: ['d', 'zz', 'a'],
      active: 'a',
      pinned: ['d'],
    });
    expect(ids(l)).toEqual(['d', 'a', 'b', 'c']);
    expect(l.root.activePaneId).toBe('a');
    expect(l.root.panes![0]!['pinned']).toBe(true);
  });
});
