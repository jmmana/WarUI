import { expect, it, vi } from 'vitest';
import {
  createViewportModel,
  logicalScrollStart,
  type ScrollTarget,
} from './viewport.js';

const makeTarget = (
  height = 100,
): ScrollTarget & { top: number; mode: string } => {
  const t = {
    top: 0,
    mode: '',
    getScrollTop: () => t.top,
    setScrollTop: (top: number, mode: 'auto' | 'smooth') => {
      t.top = top;
      t.mode = mode;
    },
    getHeight: () => height,
  };
  return t;
};
const ids = Array.from({ length: 100 }, (_, i) => `r${i}`);
// Rows 0..9 are 20px, the rest 10px (variable heights).
const heightOf = (id: string) => (Number(id.slice(1)) < 10 ? 20 : 10);

it('aligns rows at start, center, end and nearest', () => {
  const model = createViewportModel({ getRowIds: () => ids, rowHeight: 10 });
  const t = makeTarget();
  model.attach(t);
  model.scrollToRow('r50', 'start');
  expect(t.top).toBe(500);
  model.scrollToRow('r50', 'center');
  expect(t.top).toBe(455);
  model.scrollToRow('r50', 'end');
  expect(t.top).toBe(410);
  t.top = 400;
  model.scrollToRow('r45', 'nearest'); // already visible (450..460 within 400..500)
  expect(t.top).toBe(400);
  model.scrollToRow('r80', 'nearest');
  expect(t.top).toBe(710);
});

it('applies scrollToRow made before the container is ready', () => {
  const model = createViewportModel({ getRowIds: () => ids, rowHeight: 10 });
  expect(model.scrollToRow('r20')).toBe(true);
  const t = makeTarget();
  model.attach(t);
  expect(t.top).toBe(200);
  expect(model.scrollToRow('missing')).toBe(false);
});

it('restores by row id after heights and data change', () => {
  let rows = ids;
  let h: (id: string) => number = heightOf;
  const model = createViewportModel({
    getRowIds: () => rows,
    rowHeight: (id) => h(id),
  });
  const t = makeTarget();
  model.attach(t);
  t.top = 230; // rows 0..9 = 200px, then r10 starts at 200 -> anchor r13 offset 0
  const saved = model.save();
  expect(saved).toMatchObject({ anchorRowId: 'r13', offset: 0 });
  h = () => 30;
  t.top = 0;
  model.restore(saved);
  expect(t.top).toBe(13 * 30);
  rows = ids.filter((id) => id !== 'r13');
  model.restore(saved);
  expect(model.getViewport().anchorRowId).toBeDefined();
});

it('falls back when the anchor row was removed', () => {
  let rows = ids;
  const model = createViewportModel({ getRowIds: () => rows, rowHeight: 10 });
  const t = makeTarget();
  model.attach(t);
  t.top = 300;
  const saved = model.save();
  rows = ids.filter((id) => id !== 'r30');
  model.restore(saved);
  expect(t.top).toBe(300); // r31 is now at index 30
});

it('throttles viewport:changed to one per frame', () => {
  const frames: (() => void)[] = [];
  const model = createViewportModel({
    getRowIds: () => ids,
    rowHeight: 10,
    schedule: (run) => frames.push(run),
  });
  model.attach(makeTarget());
  const listener = vi.fn();
  model.on(listener);
  model.notifyScroll();
  model.notifyScroll();
  model.notifyScroll();
  expect(frames).toHaveLength(1);
  frames[0]?.();
  expect(listener).toHaveBeenCalledTimes(1);
});

it('only writes the configured target and honours reduced motion', () => {
  const model = createViewportModel({
    getRowIds: () => ids,
    rowHeight: 10,
    prefersReducedMotion: () => true,
  });
  const t = makeTarget();
  model.attach(t);
  model.scrollToRow('r5');
  expect(t.mode).toBe('auto');
});

it('handles a zero-height container', () => {
  const model = createViewportModel({ getRowIds: () => ids, rowHeight: 10 });
  const t = makeTarget(0);
  model.attach(t);
  expect(() => model.scrollToRow('r5', 'end')).not.toThrow();
  expect(t.top).toBe(60);
});

it('normalises RTL horizontal scroll', () => {
  expect(logicalScrollStart(-40, 500, 100, 'rtl')).toBe(40);
  expect(logicalScrollStart(300, 500, 100, 'rtl')).toBe(100);
  expect(logicalScrollStart(40, 500, 100, 'ltr')).toBe(40);
});

it('tracks the column anchor', () => {
  const model = createViewportModel({ getRowIds: () => ids, rowHeight: 10 });
  model.scrollToColumn('price');
  expect(model.getViewport().columnAnchorId).toBe('price');
});
