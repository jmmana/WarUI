import { describe, expect, it } from 'vitest';
import {
  selectBundleReport,
  selectCreateHeadless,
  selectFilterLabels,
  selectLayerCss,
  selectMergeClasses,
  selectMirror,
  selectReevaluate,
  selectSheetAccessibility,
  selectStateMatrix,
  selectWorkerFilter,
  type SelectWorkerLike,
} from './select-platform.js';

const fakeWorker = (fail: boolean): SelectWorkerLike => {
  const worker: SelectWorkerLike = {
    onmessage: null,
    onerror: null,
    terminate: () => undefined,
    postMessage: ({ query }) => {
      queueMicrotask(() =>
        fail
          ? worker.onerror?.(new Error('boom'))
          : worker.onmessage?.({ data: [9, query.length] }),
      );
    },
  };
  return worker;
};

describe('WarSelect platform helpers', () => {
  it('filters in a worker and falls back on error', async () => {
    const labels = ['alpha', 'beta', 'alpine'];
    const errors: unknown[] = [];
    const viaWorker = selectWorkerFilter(labels, {
      filterWorker: true,
      create: () => fakeWorker(false),
    });
    expect((await viaWorker('al')).where).toBe('worker');
    const broken = selectWorkerFilter(labels, {
      filterWorker: true,
      create: () => fakeWorker(true),
      onWorkerError: (e) => errors.push(e),
    });
    expect(await broken('al')).toEqual({ hits: [0, 2], where: 'main' });
    expect(errors).toHaveLength(1);
    expect(
      (await selectWorkerFilter(labels, { filterWorker: false })('be')).hits,
    ).toEqual([1]);
    expect(selectFilterLabels(labels, 'A')).toEqual([0, 1, 2]);
  });

  it('checks size budgets', () => {
    const mods = [
      { name: 'core', gzip: 9000 },
      { name: 'virtual', gzip: 3000 },
    ];
    expect(selectBundleReport(mods, ['core'], { core: 10000 })).toEqual({
      total: 9000,
      over: [],
      ok: true,
    });
    expect(
      selectBundleReport(mods, ['core', 'virtual'], {
        core: 10000,
        virtual: 2000,
      }).over,
    ).toEqual(['virtual']);
  });

  it('builds the state matrix and mirrors for RTL', () => {
    const cells = selectStateMatrix(['outlined', 'filled', 'ghost']);
    expect(cells).toHaveLength(27);
    expect(cells.find((c) => c.state === 'error')?.props.status).toBe('error');
    const rtl = selectMirror('rtl');
    expect(rtl.prefixSide).toBe('right');
    expect(rtl.flipIcon('chevron')).toBe(true);
    expect(rtl.flipIcon('check')).toBe(false);
    expect(selectMirror('ltr').flipIcon('chevron')).toBe(false);
  });

  it('drives a headless select', () => {
    const picked: string[] = [];
    const h = selectCreateHeadless(['a', 'b', 'c'], (v) => picked.push(v));
    h.actions.open();
    h.actions.move(2);
    expect(h.state.highlightedIndex).toBe(2);
    expect(h.getTriggerProps()['aria-expanded']).toBe(true);
    h.actions.select(2);
    expect(picked).toEqual(['c']);
    expect(h.state.isOpen).toBe(false);
    expect(h.getOptionProps(2)['aria-selected']).toBe(true);
  });

  it('merges utility classes and layers css', () => {
    expect(selectMergeClasses('px-2 py-1 ring', 'px-6')).toBe('py-1 ring px-6');
    expect(selectMergeClasses('hover:px-2', 'px-6', false)).toBe(
      'hover:px-2 px-6',
    );
    expect(selectLayerCss('.a{}', 'war.theme')).toContain('@layer war.theme {');
  });

  it('adapts to rotation and exposes the sheet tree', () => {
    const state = { open: true, active: 4, scrollTop: 120 };
    const portrait = selectReevaluate(state, { width: 390, height: 800 });
    expect(portrait).toMatchObject({
      mode: 'sheet',
      open: true,
      active: 4,
      scrollTop: 120,
      sheetHeight: 480,
    });
    expect(selectReevaluate(state, { width: 800, height: 390 }).mode).toBe(
      'popup',
    );
    expect(selectReevaluate(state, { width: 600, height: 400 }).mode).toBe(
      'fullscreen',
    );
    expect(
      selectReevaluate(state, { width: 390, height: 800 }, false).mode,
    ).toBe('popup');
    const tree = selectSheetAccessibility({
      label: 'Pick',
      options: ['a', 'b'],
      selected: 'b',
      initialFocus: 'selected',
    });
    expect(tree.focus).toBe('option:b');
    expect(tree.dialog['aria-modal']).toBe(true);
    expect(tree.announce('b')).toBe('b, selected');
  });
});
