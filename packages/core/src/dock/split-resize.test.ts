import { describe, expect, it, vi } from 'vitest';
import { DockLayoutError } from './document-area.js';
import {
  createSplitResizer,
  type ResizeMode,
  type SplitPane,
  type SplitResizer,
  type SplitResizerOptions,
} from './split-resize.js';

function record(resizer: SplitResizer) {
  const log: { type: string; event: any }[] = [];
  for (const type of ['resize', 'resizeEnd', 'collapse', 'expand'] as const) {
    resizer.on(type, (event) => log.push({ type, event }));
  }
  return log;
}

const ofType = (log: { type: string }[], type: string) => log.filter((l) => l.type === type);

function side(over: Partial<SplitPane> = {}): SplitPane {
  return {
    id: 'side',
    size: 300,
    minSize: 100,
    maxSize: 600,
    collapsible: true,
    collapsedSize: 0,
    ...over,
  };
}

function make(over: Partial<SplitResizerOptions> = {}, sidePane: Partial<SplitPane> = {}) {
  return createSplitResizer({
    before: side(sidePane),
    after: { id: 'main', size: 700, minSize: 200 },
    ...over,
  });
}

function panel(pane: Partial<SplitPane> = {}, over: Partial<SplitResizerOptions> = {}) {
  return createSplitResizer({
    before: { id: 'main', size: 400, minSize: 100 },
    after: {
      id: 'bottom',
      size: 200,
      minSize: 120,
      collapsible: true,
      collapsedSize: 0,
      collapseThreshold: 60,
      ...pane,
    },
    warn: () => undefined,
    ...over,
  });
}

describe('F10 live versus ghost resize', () => {
  it('ghost: sizes stay unchanged until endDrag and previews are flagged', () => {
    const r = make({ resizeMode: 'ghost' });
    const log = record(r);
    r.startDrag();
    r.dragTo(400);
    r.dragTo(420);
    expect(r.getSizes()).toEqual({ before: 300, after: 700 });
    expect(r.getGhostPosition()).toBe(420);
    const resizes = ofType(log, 'resize');
    expect(resizes).toHaveLength(2);
    expect(resizes.every((l) => l.event.isPreview === true)).toBe(true);
    expect(resizes[1]?.event.sizes).toEqual({ before: 420, after: 580 });
    r.endDrag();
    expect(r.getSizes()).toEqual({ before: 420, after: 580 });
    expect(r.getGhostPosition()).toBeNull();
    expect(ofType(log, 'resizeEnd')).toHaveLength(1);
    expect(ofType(log, 'resizeEnd')[0]?.event).toMatchObject({ canceled: false });
  });

  it('live: sizes and a non-preview resize event update on every move', () => {
    const r = make({ resizeMode: 'live' });
    const log = record(r);
    r.startDrag();
    r.dragTo(350);
    expect(r.getSizes()).toEqual({ before: 350, after: 650 });
    r.dragTo(380);
    expect(r.getSizes()).toEqual({ before: 380, after: 620 });
    expect(r.getGhostPosition()).toBeNull();
    const resizes = ofType(log, 'resize');
    expect(resizes).toHaveLength(2);
    expect(resizes.every((l) => l.event.isPreview === false)).toBe(true);
    r.endDrag();
    expect(r.getSizes()).toEqual({ before: 380, after: 620 });
  });

  it('the ghost line respects min, max and snap constraints', () => {
    const r = make({ resizeMode: 'ghost', snapPoints: [250], snapDistance: 10 });
    r.startDrag();
    r.dragTo(50);
    expect(r.getGhostPosition()).toBe(100);
    r.dragTo(900);
    expect(r.getGhostPosition()).toBe(600);
    r.dragTo(255);
    expect(r.getGhostPosition()).toBe(250);
    r.dragTo(270);
    expect(r.getGhostPosition()).toBe(270);
  });

  it('Escape cancels a drag in both modes and restores the sizes', () => {
    for (const resizeMode of ['live', 'ghost'] as ResizeMode[]) {
      const r = make({ resizeMode });
      const log = record(r);
      r.startDrag();
      r.dragTo(450);
      expect(r.handleKeyDown('Escape')).toBe(true);
      expect(r.getSizes()).toEqual({ before: 300, after: 700 });
      expect(r.isDragging()).toBe(false);
      expect(r.getGhostPosition()).toBeNull();
      expect(ofType(log, 'resizeEnd')[0]?.event).toMatchObject({ canceled: true });
      r.dragTo(500);
      expect(r.getSizes()).toEqual({ before: 300, after: 700 });
    }
  });

  it('Escape without a drag is not handled', () => {
    expect(make().handleKeyDown('Escape')).toBe(false);
  });

  it('keeps the mode of a drag when the mode is switched mid-drag', () => {
    const r = make({ resizeMode: 'ghost' });
    r.startDrag();
    r.setMode('live');
    r.dragTo(400);
    expect(r.getSizes().before).toBe(300);
    r.endDrag();
    expect(r.getSizes().before).toBe(400);
    expect(r.getMode()).toBe('live');
    r.startDrag();
    r.dragTo(450);
    expect(r.getSizes().before).toBe(450);
  });

  it('keyboard resizing applies live even in ghost mode', () => {
    const r = make({ resizeMode: 'ghost' });
    const log = record(r);
    r.resizeBy(20);
    expect(r.getSizes()).toEqual({ before: 320, after: 680 });
    expect(ofType(log, 'resize')[0]?.event.isPreview).toBe(false);
    expect(ofType(log, 'resizeEnd')).toHaveLength(1);
  });
});

describe('F11 collapse and restore', () => {
  it('double-click collapses and a second one restores the exact size', () => {
    const r = make();
    const log = record(r);
    expect(r.handleDoubleClick()).toBe(true);
    expect(r.getSizes()).toEqual({ before: 0, after: 1000 });
    expect(r.isCollapsed('side')).toBe(true);
    expect(ofType(log, 'collapse')[0]?.event).toMatchObject({
      paneId: 'side',
      sizeBefore: 300,
      sizeAfter: 0,
    });
    expect(r.handleDoubleClick()).toBe(true);
    expect(r.getSizes()).toEqual({ before: 300, after: 700 });
    expect(r.isCollapsed('side')).toBe(false);
    expect(ofType(log, 'expand')[0]?.event).toMatchObject({
      paneId: 'side',
      sizeBefore: 0,
      sizeAfter: 300,
    });
  });

  it('uses collapsedSize and ignores minSize while collapsed', () => {
    const r = make({}, { collapsedSize: 24 });
    r.toggleCollapse();
    expect(r.getSizes()).toEqual({ before: 24, after: 976 });
  });

  it('collapseOnDoubleClick false disables the gesture but not Enter', () => {
    const r = make({ collapseOnDoubleClick: false });
    expect(r.handleDoubleClick()).toBe(false);
    expect(r.isCollapsed('side')).toBe(false);
    expect(r.handleKeyDown('Enter')).toBe(true);
    expect(r.isCollapsed('side')).toBe(true);
  });

  it('collapses the "after" pane when it is the target', () => {
    const r = createSplitResizer({
      before: { id: 'main', size: 700 },
      after: { id: 'side', size: 300, collapsible: true },
      collapseTarget: 'after',
    });
    r.handleDoubleClick();
    expect(r.getSizes()).toEqual({ before: 1000, after: 0 });
    expect(r.isCollapsed('side')).toBe(true);
  });

  it('does nothing when the target is not collapsible', () => {
    const r = make({}, { collapsible: false });
    expect(r.toggleCollapse()).toBe(false);
    expect(r.getSizes().before).toBe(300);
  });

  it('restores the last size clamped to the current constraints', () => {
    const r = make();
    r.collapsePane('side');
    r.setTotal(400);
    expect(r.getSizes()).toEqual({ before: 0, after: 400 });
    r.expandPane('side');
    expect(r.getSizes()).toEqual({ before: 200, after: 200 });
  });

  it('dragging a collapsed splitter outward expands the pane', () => {
    const r = make();
    const log = record(r);
    r.collapsePane('side');
    r.startDrag();
    r.dragTo(0);
    expect(r.getSizes().before).toBe(0);
    r.dragTo(150);
    expect(r.getSizes().before).toBe(150);
    r.endDrag();
    expect(r.isCollapsed('side')).toBe(false);
    expect(r.getSizes()).toEqual({ before: 150, after: 850 });
    expect(ofType(log, 'expand')[0]?.event).toMatchObject({ sizeBefore: 0, sizeAfter: 150 });
  });

  it('cancelling a drag on a collapsed pane keeps it collapsed', () => {
    const r = make();
    r.collapsePane('side');
    r.startDrag();
    r.dragTo(200);
    r.handleKeyDown('Escape');
    expect(r.isCollapsed('side')).toBe(true);
    expect(r.getSizes()).toEqual({ before: 0, after: 1000 });
  });

  it('collapsePane and expandPane match the gesture and are idempotent', () => {
    const gesture = make();
    gesture.handleDoubleClick();
    const api = make();
    const log = record(api);
    expect(api.collapsePane('side')).toBe(true);
    expect(api.collapsePane('side')).toBe(false);
    expect(api.getSizes()).toEqual(gesture.getSizes());
    expect(ofType(log, 'collapse')).toHaveLength(1);
    expect(api.expandPane('side')).toBe(true);
    expect(api.expandPane('side')).toBe(false);
    expect(api.getSizes()).toEqual({ before: 300, after: 700 });
  });

  it('rejects unknown and non-collapsible panes', () => {
    const r = make();
    expect(() => r.collapsePane('nope')).toThrow(DockLayoutError);
    expect(() => r.collapsePane('main')).toThrow(DockLayoutError);
  });

  it('keeps only one pane collapsed when both are collapsible', () => {
    const r = createSplitResizer({
      before: { id: 'a', size: 300, collapsible: true },
      after: { id: 'b', size: 700, collapsible: true },
    });
    const log = record(r);
    r.collapsePane('a');
    r.collapsePane('b');
    expect(r.isCollapsed('a')).toBe(false);
    expect(r.isCollapsed('b')).toBe(true);
    expect(log.map((l) => `${l.type}:${l.event.paneId}`)).toEqual([
      'collapse:a',
      'expand:a',
      'collapse:b',
    ]);
    expect(r.getSizes()).toEqual({ before: 1000, after: 0 });
  });
});

describe('F12 auto-collapse below a drag threshold', () => {
  it('releasing between threshold and minSize leaves the pane at minSize', () => {
    const r = panel();
    const log = record(r);
    r.startDrag();
    r.dragTo(510); // bottom wants 90px
    expect(r.getCollapsePreview()).toBeNull();
    r.endDrag();
    expect(r.getSizes()).toEqual({ before: 480, after: 120 });
    expect(r.isCollapsed('bottom')).toBe(false);
    expect(ofType(log, 'collapse')).toHaveLength(0);
  });

  it('releasing below the threshold collapses the pane and fires collapse', () => {
    const r = panel();
    const log = record(r);
    r.startDrag();
    r.dragTo(560); // bottom wants 40px
    expect(r.getCollapsePreview()).toBe('bottom');
    expect(r.getSizes()).toEqual({ before: 480, after: 120 });
    r.endDrag();
    expect(r.isCollapsed('bottom')).toBe(true);
    expect(r.getSizes()).toEqual({ before: 600, after: 0 });
    expect(ofType(log, 'collapse')[0]?.event).toMatchObject({
      paneId: 'bottom',
      sizeBefore: 200,
      sizeAfter: 0,
    });
    r.expandPane('bottom');
    expect(r.getSizes()).toEqual({ before: 400, after: 200 });
  });

  it('shows the collapse preview only while below the threshold', () => {
    const r = panel();
    r.startDrag();
    r.dragTo(560);
    expect(r.getCollapsePreview()).toBe('bottom');
    r.dragTo(510);
    expect(r.getCollapsePreview()).toBeNull();
    r.dragTo(560);
    r.endDrag();
    expect(r.getCollapsePreview()).toBeNull();
  });

  it('dragging a collapsed pane beyond the threshold expands it to minSize', () => {
    const r = panel();
    r.collapsePane('bottom');
    const log = record(r);
    r.startDrag();
    r.dragTo(560); // 40px, still below the threshold
    r.endDrag();
    expect(r.isCollapsed('bottom')).toBe(true);
    r.startDrag();
    r.dragTo(530); // 70px, beyond the threshold
    r.endDrag();
    expect(r.isCollapsed('bottom')).toBe(false);
    expect(r.getSizes()).toEqual({ before: 480, after: 120 });
    expect(ofType(log, 'expand')).toHaveLength(1);
  });

  it('clamps a threshold above minSize and warns', () => {
    const warn = vi.fn();
    const r = panel({ collapseThreshold: 200 }, { warn });
    expect(warn).toHaveBeenCalledTimes(1);
    r.startDrag();
    r.dragTo(500); // 100px < minSize 120
    expect(r.getCollapsePreview()).toBe('bottom');
    r.dragTo(480); // 120px
    expect(r.getCollapsePreview()).toBeNull();
  });

  it('ignores auto-collapse on a fixed pane', () => {
    const r = panel({ fixed: true });
    r.startDrag();
    r.dragTo(560);
    expect(r.getCollapsePreview()).toBeNull();
    r.endDrag();
    expect(r.isCollapsed('bottom')).toBe(false);
    expect(r.getSizes()).toEqual({ before: 480, after: 120 });
  });

  it('works together with ghost mode', () => {
    const r = panel({}, { resizeMode: 'ghost' });
    const log = record(r);
    r.startDrag();
    r.dragTo(560);
    expect(r.getSizes()).toEqual({ before: 400, after: 200 });
    expect(r.getGhostPosition()).toBe(480);
    expect(ofType(log, 'resize')[0]?.event).toMatchObject({
      isPreview: true,
      collapsePreviewId: 'bottom',
    });
    r.endDrag();
    expect(r.isCollapsed('bottom')).toBe(true);
    expect(ofType(log, 'collapse')).toHaveLength(1);
    expect(ofType(log, 'resizeEnd')).toHaveLength(1);
  });

  it('Escape during a collapse preview restores the sizes without collapsing', () => {
    const r = panel();
    r.startDrag();
    r.dragTo(560);
    r.handleKeyDown('Escape');
    expect(r.isCollapsed('bottom')).toBe(false);
    expect(r.getSizes()).toEqual({ before: 400, after: 200 });
  });

  it('keyboard stepping below minSize never auto-collapses', () => {
    const r = panel();
    r.resizeBy(300);
    expect(r.getSizes()).toEqual({ before: 480, after: 120 });
    expect(r.isCollapsed('bottom')).toBe(false);
    r.handleKeyDown('Enter');
    expect(r.isCollapsed('main')).toBe(false);
  });
});