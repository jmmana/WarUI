/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-return, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-assignment */
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import {
  treeDelay,
  treeKeys,
  treeMake as make,
  treeRecord as record,
  treeRow,
} from './tree-grid-test-kit.js';
import type { WarTreeGrid } from './war-tree-grid.js';

type G = WarTreeGrid;
beforeEach(() => {
  Object.defineProperty(HTMLElement.prototype, 'clientHeight', {
    configurable: true,
    get(this: HTMLElement) {
      return this.classList?.contains('scroller') ? 320 : 0;
    },
  });
  Object.defineProperty(HTMLElement.prototype, 'clientWidth', {
    configurable: true,
    get(this: HTMLElement) {
      return this.classList?.contains('scroller') ? 400 : 0;
    },
  });
});
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.useRealTimers();
  delete (HTMLElement.prototype as any).clientHeight;
  delete (HTMLElement.prototype as any).clientWidth;
});

const forest = (roots: number, kids: number, prefix = 'r') =>
  Array.from({ length: roots }, (_, r) => ({
    id: `${prefix}${r}`,
    name: `Root ${r}`,
    children: Array.from({ length: kids }, (_, k) => ({
      id: `${prefix}${r}-${k}`,
      name: `Kid ${r}.${k}`,
      v: k,
    })),
  }));
const open = { defaultExpandDepth: 9, columns: [{ field: 'name' }] };
const rh = (el: G) => el.colsUi.baseRowHeight;
const domRows = (el: G) => treeKeys(el).length;
const settle = async (el: G) => {
  await el.updateComplete;
  await el.updateComplete;
};

test('TREE-A09-F01 only the viewport rows and the buffer reach the DOM at any size', async () => {
  for (const [roots, kids] of [
    [5, 20],
    [50, 40],
    [100, 100],
  ] as const) {
    const el = await make(open, forest(roots, kids));
    await settle(el);
    const total = el.getFlatRowCount();
    expect(total).toBe(roots * (kids + 1));
    const cap = Math.ceil(320 / rh(el)) + 2 * 5 + 2;
    expect(domRows(el)).toBeLessThanOrEqual(cap);
    expect(
      Math.abs(el.virtualScrollHeight - total * rh(el)),
    ).toBeLessThanOrEqual(1);
    document.body.replaceChildren();
  }
  const el = await make(open, forest(20, 40));
  await settle(el);
  const events = record(el, 'war-rendered-rows-changed');
  el.setScrollTop(rh(el) * 300);
  await settle(el);
  const range = el.getRenderedRowRange();
  expect(range.first).toBeLessThanOrEqual(300);
  expect(range.last).toBeGreaterThan(300);
  expect(events.length).toBeGreaterThan(0);
  expect(domRows(el)).toBeLessThanOrEqual(Math.ceil(320 / rh(el)) + 12);
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const big = await make(
    { ...open, rowVirtualization: false },
    forest(20, 300),
  );
  await settle(big);
  expect(domRows(big)).toBe(5000);
  expect(
    warn.mock.calls.filter((c) =>
      String(c[0]).includes('virtualization is off'),
    ),
  ).toHaveLength(1);
  const t0 = performance.now();
  const sized = await make(open, forest(100, 100));
  await sized.updateComplete;
  expect(performance.now() - t0).toBeLessThan(2000);
});

test('TREE-A09-F02 rowBuffer sets the overscan, may be zero, and row height changes keep the top node', async () => {
  const el = await make({ ...open, rowBuffer: 5 }, forest(30, 40));
  await settle(el);
  el.setScrollTop(rh(el) * 400);
  await settle(el);
  const visible = Math.ceil(320 / rh(el));
  const r5 = el.getRenderedRowRange();
  const top = Math.floor((rh(el) * 400) / rh(el));
  expect(top - r5.first).toBe(5);
  expect(r5.last - (top + visible)).toBeGreaterThanOrEqual(5);
  el.rowBuffer = 0;
  await settle(el);
  const r0 = el.getRenderedRowRange();
  expect(top - r0.first).toBe(0);
  expect(r0.last - r0.first).toBeLessThanOrEqual(visible + 1);
  el.rowBuffer = 20;
  await settle(el);
  expect(domRows(el)).toBeGreaterThan(r0.last - r0.first);
  const blank = record(el, 'war-blank-area-detected');
  el.scale.onScroll(rh(el) * 900);
  expect(blank).toHaveLength(1);
  const before = treeKeys(el)[20];
  const keyAtTop = el.getRows()[Math.floor(el.scrollTop / rh(el))]!.key;
  await el.setRowHeight(48);
  await settle(el);
  expect(rh(el)).toBe(48);
  expect(el.scrollTop).toBeCloseTo(
    el.getRows().findIndex((r) => r.key === keyAtTop) * 48,
    0,
  );
  expect(before).toBeTruthy();
});

test('TREE-A09-F03 callback heights are asked once per node and auto mode re-measures', async () => {
  const getRowHeight = vi.fn((c: { row: any }) => (c.row.children ? 48 : 32));
  const el = await make(
    { ...open, rowHeightMode: 'callback', getRowHeight },
    forest(10, 20),
  );
  await settle(el);
  const calls = getRowHeight.mock.calls.length;
  for (let i = 0; i < 3; i++) {
    el.requestUpdate();
    await settle(el);
  }
  expect(getRowHeight.mock.calls.length).toBe(calls);
  const ids = new Set(getRowHeight.mock.calls.map((c) => (c[0] as any).row.id));
  expect(ids.size).toBe(getRowHeight.mock.calls.length);
  el.applyTransaction({ update: [{ id: 'r0-1', name: 'edited' }] });
  await settle(el);
  expect(getRowHeight.mock.calls.length).toBeGreaterThan(calls);
  const changed = record(el, 'war-row-heights-changed');
  el.resetRowHeights();
  expect(changed.length).toBeGreaterThan(0);
  const auto = await make(
    { ...open, autoRowHeight: true, estimatedRowHeight: 40 },
    forest(10, 20),
  );
  await settle(auto);
  expect(auto.colsUi.heightOf(auto.getRows()[0]!, 0)).toBe(40);
  const first = auto.getRows()[0]!.key;
  expect(treeRow(auto, first)).toBeTruthy();
  expect(auto.virtualScrollHeight).toBeGreaterThan(0);
});

test('TREE-A09-F04 column virtualization keeps pinned and tree columns and a bounded window', async () => {
  const columns = [
    { field: 'name', pinned: 'left' as const },
    ...Array.from({ length: 60 }, (_, i) => ({
      field: `c${i}`,
      type: 'number',
      width: 100,
    })),
    { field: 'total', pinned: 'right' as const },
  ];
  const data = forest(3, 5).map((r) => ({
    ...r,
    children: r.children.map((c) => ({
      ...c,
      ...Object.fromEntries(columns.map((_, i) => [`c${i}`, i])),
    })),
  }));
  const el = await make(
    { ...open, columns, columnVirtualization: true, columnBuffer: 2 },
    data,
  );
  await settle(el);
  const cells = () =>
    [...treeRow(el, 'r0')!.querySelectorAll('[data-field]')].map(
      (c) => (c as HTMLElement).dataset['field'],
    );
  expect(cells()).toContain('name');
  expect(cells()).toContain('total');
  const first = cells().length;
  expect(first).toBeLessThan(15);
  const range = el.getRenderedColumnRange();
  expect(range.last - range.first + 1).toBeLessThanOrEqual(
    Math.ceil(400 / 100) + 4 + 2,
  );
  const sc = el.shadowRoot!.querySelector<HTMLElement>('.scroller')!;
  sc.scrollLeft = 3000;
  sc.dispatchEvent(new Event('scroll'));
  await settle(el);
  expect(cells()).toContain('c30');
  expect(cells()).not.toContain('c1');
  expect(cells()).toContain('name');
  expect(
    el.shadowRoot!.querySelectorAll('[role="columnheader"]').length,
  ).toBeLessThan(15);
  const hd = [...el.shadowRoot!.querySelectorAll('[role="columnheader"]')].map(
    (h) => h.getAttribute('data-col'),
  );
  expect(hd).toContain('c30');
  expect(treeRow(el, 'r0')!.querySelector('[data-toggle]')).not.toBeNull();
  el.columnVirtualization = false;
  await settle(el);
  expect(cells().length).toBe(columns.length);
  el.columnVirtualization = true;
  el.setColumnWidth('c30', 300);
  await settle(el);
  expect(cells().length).toBeLessThan(columns.length);
});

test('TREE-A09-F05 expand and collapse splice only the subtree and survive deep chains', async () => {
  const el = await make(
    { defaultExpandDepth: 0, columns: [{ field: 'name' }] },
    forest(40, 50),
  );
  await settle(el);
  expect(el.getFlatRowCount()).toBe(40);
  const events = record(el, 'war-row-expanded-changed');
  await el.setNodeExpanded('r7', true);
  await settle(el);
  expect(el.getFlatRowCount()).toBe(40 + 50);
  expect(el.flattenStats.strategy).toBe('incremental');
  expect(el.flattenStats.rowsTouched).toBe(50);
  expect(el.getRows()[8]!.key).toBe('r7-0');
  expect(events.at(-1)!.detail).toMatchObject({
    id: 'r7',
    open: true,
    rowsTouched: 50,
  });
  const rebuilds = el.flattenStats.rebuilds;
  await el.toggleNode('r7');
  await settle(el);
  expect(el.flattenStats.rowsTouched).toBe(50);
  expect(el.flattenStats.rebuilds).toBe(rebuilds);
  expect(el.getFlatRowCount()).toBe(40);
  el.flattenStrategy = 'full';
  await settle(el);
  await el.setNodeExpanded('r7', true);
  await settle(el);
  expect(el.flattenStats.strategy).toBe('full');
  expect(el.flattenStats.rowsTouched).toBe(40 + 50);
  el.flattenStrategy = 'incremental';
  const deep: any = { id: 'd0', name: 'd0' };
  let cur = deep;
  for (let i = 1; i < 10000; i++) {
    const n: any = { id: `d${i}`, name: `d${i}` };
    cur.children = [n];
    cur = n;
  }
  const d = await make({ columns: [{ field: 'name' }] }, [deep]);
  await d.expandAll();
  await settle(d);
  expect(d.getFlatRowCount()).toBe(10000);
  const e = await make(
    { defaultExpandDepth: 9, columns: [{ field: 'name' }] },
    forest(5, 4),
  );
  await e.setNodeExpanded('r1', false);
  await e.setNodeExpanded('r1', true);
  expect(e.isExpanded('r1')).toBe(true);
  await e.setNodeExpanded('r1-0', true);
  expect(e.isExpanded('r1-0')).toBe(false);
});

test('TREE-A09-F06 bulk expansion is chunked, cancellable and reports one summary', async () => {
  const data = forest(30, 3).map((r) => ({
    ...r,
    children: r.children.map((c) => ({
      ...c,
      children: [{ id: `${c.id}-x`, name: 'x' }],
    })),
  }));
  const el = await make(
    { defaultExpandDepth: 0, columns: [{ field: 'name' }] },
    data,
  );
  await settle(el);
  const progress = record(el, 'war-bulk-expand-progress');
  const summary = record(el, 'war-row-expanded-changed');
  const done = record(el, 'war-bulk-expand-complete');
  const res = await el.expandToLevel(3, { chunkSize: 10 });
  expect(res.cancelled).toBe(false);
  expect(progress.length).toBeGreaterThan(1);
  expect(summary).toHaveLength(1);
  expect(done).toHaveLength(1);
  await settle(el);
  expect(el.getFlatRowCount()).toBe(30 + 30 * 3 * 2);
  const t = performance.now();
  await el.expandToLevel(1);
  await settle(el);
  expect(el.getFlatRowCount()).toBe(30);
  expect(performance.now() - t).toBeLessThan(500);
  const ac = new AbortController();
  const p = el.expandToLevel(4, { chunkSize: 5, signal: ac.signal });
  ac.abort();
  const r2 = await p;
  expect(r2.cancelled).toBe(true);
  await settle(el);
  el.setScrollTop(rh(el) * 10);
  const anchor = el.getRows()[10]!.key;
  await el.expandToLevel(2);
  await settle(el);
  expect(el.getRows()[Math.round(el.scrollTop / rh(el))]!.key).toBe(anchor);
});

test('TREE-A09-F07 root pagination keeps every root with its descendants on one page', async () => {
  const el = await make(
    { ...open, pagination: true, pageSize: 10, page: 0 },
    forest(95, 3),
  );
  await settle(el);
  expect(Math.ceil(el.getRootNodes().length / 10)).toBe(10);
  const rootsOn = () =>
    el
      .getRows()
      .map((r) => r.key)
      .filter((k) => !k.includes('-'));
  expect(rootsOn()).toHaveLength(10);
  el.goToPage(2);
  await settle(el);
  expect(rootsOn()).toEqual(Array.from({ length: 10 }, (_, i) => `r${20 + i}`));
  expect(el.getRows().filter((r) => r.key.startsWith('r20-'))).toHaveLength(3);
  await el.setNodeExpanded('r21', false);
  await settle(el);
  expect(rootsOn()).toHaveLength(10);
  expect(el.getRows().length).toBe(10 + 9 * 3);
  const events = record(el, 'war-page-changed');
  el.goToPage(9);
  await settle(el);
  expect(rootsOn()).toHaveLength(5);
  expect(events.length).toBeGreaterThan(0);
  el.pageSize = 25;
  el.page = 0;
  await settle(el);
  expect(rootsOn()).toHaveLength(25);
  expect(domRows(el)).toBeLessThanOrEqual(Math.ceil(320 / rh(el)) + 12);
});

test('TREE-A09-F12 transactions touch only affected rows and focus moves on removal', async () => {
  const el = await make(open, forest(5, 4));
  await settle(el);
  const rowOf = (id: string) => treeRow(el, id)!;
  const keep = rowOf('r3');
  const applied = record(el, 'war-transaction-applied');
  const res = el.applyTransaction({
    add: [{ id: 'new1', name: 'New' }],
    update: [{ id: 'r1-1', name: 'Changed' }],
  });
  await settle(el);
  expect(res.added.map((n) => n.id)).toEqual(['new1']);
  expect(rowOf('r3')).toBe(keep);
  expect(applied).toHaveLength(1);
  expect(rowOf('r1-1').textContent).toContain('Changed');
  const mv = el.applyTransaction({ move: [{ id: 'r2-0', newParentId: 'r4' }] });
  await settle(el);
  expect(mv.moved.map((n) => n.id)).toEqual(['r2-0']);
  expect(el.getNodeById('r2-0')!.parent!.id).toBe('r4');
  el.applyTransaction({ remove: ['r0'] });
  await settle(el);
  expect(el.getNodeById('r0-1')).toBeUndefined();
  const f = await make(open, [
    {
      id: 'p',
      name: 'P',
      children: [
        { id: 'a', name: 'A' },
        { id: 'b', name: 'B' },
        { id: 'c', name: 'C' },
      ],
    },
  ]);
  await settle(f);
  treeRow(f, 'b')!.focus();
  f.applyTransaction({ remove: ['b'] });
  await settle(f);
  await treeDelay(5);
  const active = f.shadowRoot!.activeElement?.getAttribute('data-key');
  expect(['a', 'c', 'p']).toContain(active);
  const idOf = await make({ ...open, getNodeId: (r: any) => `n-${r.k}` }, [
    { k: 1, name: 'x' },
  ]);
  expect(idOf.getNodeById('n-1')).toBeDefined();
});

test('TREE-A09-F13 async batches merge writes, keep order and expose the queue', async () => {
  const el = await make({ ...open, asyncTransactionWaitMs: 30 }, forest(3, 3));
  await settle(el);
  const flushed = record(el, 'war-async-transactions-flushed');
  const p1 = el.applyTransactionAsync({ update: [{ id: 'r0', name: 'one' }] });
  const p2 = el.applyTransactionAsync({ update: [{ id: 'r0', name: 'two' }] });
  const p3 = el.applyTransactionAsync({ add: [{ id: 'z', name: 'Z' }] });
  expect(el.getNodeById('r0')!.row).toMatchObject({ name: 'Root 0' });
  await Promise.all([p1, p2, p3]);
  expect((el.getNodeById('r0')!.row as any).name).toBe('two');
  expect(flushed).toHaveLength(1);
  expect(flushed[0]!.detail.count).toBe(3);
  expect(el.getRootNodes().at(-1)!.id).toBe('z');
  const f = await make({ ...open, asyncTransactionWaitMs: 5000 }, forest(2, 2));
  const p = f.applyTransactionAsync({ update: [{ id: 'r1', name: 'now' }] });
  f.flushAsyncTransactions();
  await p;
  expect((f.getNodeById('r1')!.row as any).name).toBe('now');
  const frame = await make(
    { ...open, asyncTransactionWaitMs: 'frame' },
    forest(2, 2),
  );
  const q = frame.applyTransactionAsync({ update: [{ id: 'r1', name: 'f' }] });
  await q;
  expect((frame.getNodeById('r1')!.row as any).name).toBe('f');
});

test('TREE-A09-F14 scrollToNode expands ancestors, aligns, reports unknown ids and switches pages', async () => {
  const el = await make(
    { defaultExpandDepth: 0, columns: [{ field: 'name' }] },
    forest(100, 30),
  );
  await settle(el);
  expect(await el.scrollToNode('nope')).toBe(false);
  expect(await el.scrollToNode('r50-20', { expandAncestors: false })).toBe(
    false,
  );
  expect(el.isExpanded('r50')).toBe(false);
  const seen = record(el, 'war-node-scrolled-into-view');
  expect(
    await el.scrollToNode('r50-20', {
      align: 'start',
      highlight: true,
      focus: true,
    }),
  ).toBe(true);
  await settle(el);
  const idx = el.getRows().findIndex((r) => r.key === 'r50-20');
  expect(Math.abs(el.scrollTop - idx * rh(el))).toBeLessThanOrEqual(1);
  expect(treeKeys(el)).toContain('r50-20');
  expect(treeRow(el, 'r50-20')!.classList.contains('flash-target')).toBe(true);
  expect(seen).toHaveLength(1);
  await el.scrollToNode('r50-20', { align: 'center' });
  expect(
    Math.abs(el.scrollTop - (idx * rh(el) - (320 - rh(el)) / 2)),
  ).toBeLessThanOrEqual(1);
  await el.scrollToNode('r50-20', { align: 'end' });
  expect(
    Math.abs(el.scrollTop - (idx * rh(el) - 320 + rh(el))),
  ).toBeLessThanOrEqual(1);
  const paged = await make(
    { ...open, pagination: true, pageSize: 10, page: 0 },
    forest(40, 2),
  );
  await settle(paged);
  expect(await paged.scrollToNode('r25-1')).toBe(true);
  await settle(paged);
  expect(paged.page).toBe(2);
  expect(treeKeys(paged)).toContain('r25-1');
});

test('TREE-A09-F15 view state is JSON, restores by anchor or pixel and reports missing ids', async () => {
  const el = await make(open, forest(30, 30));
  await settle(el);
  await el.scrollToNode('r5-3', { align: 'start', focus: true });
  await settle(el);
  el.setScrollTop(rh(el) * 200 + 10);
  const state = el.getViewState();
  expect(state.version).toBe(1);
  expect(JSON.parse(JSON.stringify(state))).toEqual(state);
  expect(state.anchor).not.toBeNull();
  const anchorId = state.anchor!.id;
  el.applyTransaction({
    add: Array.from({ length: 50 }, (_, i) => ({ id: `ins${i}`, name: 'ins' })),
  });
  await settle(el);
  el.setScrollTop(0);
  const restored = record(el, 'war-view-state-restored');
  await el.setViewState(
    { ...state, expanded: [...state.expanded, 'ghost'] },
    { strategy: 'anchor' },
  );
  await settle(el);
  const rows = el.getRows();
  const at = rows.findIndex((r) => r.key === anchorId);
  const offset = at * rh(el) - el.scrollTop;
  expect(Math.abs(offset - state.anchor!.offset)).toBeLessThanOrEqual(1);
  expect(restored[0]!.detail.missing).toEqual(['ghost']);
  await el.setViewState(state, { strategy: 'pixel' });
  expect(el.scrollTop).toBe(state.scrollTop);
  const fresh = await make({ columns: [{ field: 'name' }] }, forest(3, 3));
  await fresh.setViewState({ ...state, expanded: ['r1'] });
  expect(fresh.isExpanded('r1')).toBe(true);
});

test('TREE-A09-F18 keyboard navigation reaches distant rows, type-ahead searches the flat list and focus survives recycling', async () => {
  const el = await make({ ...open, typeAheadSearch: true }, forest(60, 30));
  await settle(el);
  const key = (id: string, k: string, init: KeyboardEventInit = {}) =>
    treeRow(el, id)!.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: k,
        bubbles: true,
        composed: true,
        cancelable: true,
        ...init,
      }),
    );
  treeRow(el, 'r0')!.focus();
  key('r0', 'End', { ctrlKey: true });
  await treeDelay(10);
  await settle(el);
  const last = el.getRows().at(-1)!.key;
  expect(el.focusedNode!.id).toBe(last);
  expect(treeRow(el, last)!.getAttribute('aria-rowindex')).toBe(
    String(el.getRows().length + 1),
  );
  key(last, 'Home');
  await treeDelay(10);
  await settle(el);
  expect(el.focusedNode!.id).toBe('r0');
  key('r0', 'PageDown');
  await treeDelay(10);
  await settle(el);
  expect(el.getRows().findIndex((r) => r.key === el.focusedNode!.id)).toBe(
    Math.floor(320 / rh(el)) - 1,
  );
  const before = el.getRenderedRowRange();
  key(el.focusedNode!.id, 'k');
  await treeDelay(10);
  expect(el.focusedNode!.id).toBe('r0-9');
  expect(before.last).toBeGreaterThan(0);
  await el.setFocusedNode('r40-10');
  await settle(el);
  expect(el.shadowRoot!.activeElement?.getAttribute('data-key')).toBe('r40-10');
  el.setScrollTop(0);
  await settle(el);
  expect(treeRow(el, 'r40-10')).toBeUndefined();
  await el.scrollToNode('r40-10', { align: 'center' });
  await settle(el);
  await treeDelay(5);
  expect(el.shadowRoot!.activeElement?.getAttribute('data-key')).toBe('r40-10');
  expect(el.navigateToNextVisible(1)).toBe('r40-11');
});
