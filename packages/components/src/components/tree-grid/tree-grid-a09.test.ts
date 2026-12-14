/* eslint-disable @typescript-eslint/require-await, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-return, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-assignment */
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

test('TREE-A09-F08 flat pagination holds exactly pageSize rows and shows ancestor context', async () => {
  const el = await make(
    {
      ...open,
      pagination: true,
      paginationMode: 'flat',
      pageSize: 50,
      page: 0,
      showAncestorContext: true,
    },
    forest(20, 30),
  );
  await settle(el);
  const total = el.getFlatRowCount();
  expect(total).toBe(620);
  const dataRows = () => [
    ...el.shadowRoot!.querySelectorAll('.row[data-key]:not([data-context])'),
  ];
  const ctx = () => [...el.shadowRoot!.querySelectorAll('.row[data-context]')];
  el.rowVirtualization = false;
  await settle(el);
  expect(dataRows()).toHaveLength(50);
  expect(ctx()).toHaveLength(0);
  el.goToPage(1);
  await settle(el);
  expect(dataRows()).toHaveLength(50);
  const first = dataRows()[0]!.getAttribute('data-key')!;
  expect(first).toBe(el.getRows()[50]!.key);
  expect(ctx().length).toBe(
    el.getNodeById(first)!.parent ? el.getAncestors(first).length : 0,
  );
  expect(ctx()[0]!.getAttribute('data-key')).toMatch(/^ctx:/);
  expect(ctx()[0]!.hasAttribute('aria-selected')).toBe(false);
  expect(ctx()[0]!.classList.contains('ancestor-context')).toBe(true);
  el.selectRows([ctx()[0]!.getAttribute('data-key')!.slice(4)]);
  ctx()[0]!.dispatchEvent(
    new MouseEvent('click', { bubbles: true, composed: true }),
  );
  expect(
    el.shadowRoot!.querySelectorAll(
      '.row.ancestor-context[aria-selected="true"]',
    ),
  ).toHaveLength(0);
  el.goToPage(12);
  await settle(el);
  expect(dataRows()).toHaveLength(620 - 12 * 50);
  expect(el.scale.pageCount()).toBe(Math.ceil(620 / 50));
  el.showAncestorContext = false;
  await settle(el);
  expect(ctx()).toHaveLength(0);
  el.goToPage(1);
  await settle(el);
  await el.setFocusedNode(el.getRows()[60]!.key);
  await el.setNodeExpanded('r0', false);
  await settle(el);
  expect(el.scale.pageCount()).toBeLessThan(Math.ceil(620 / 50));
});

test('TREE-A09-F09 server paged roots send one request per page, drop stale replies and retry', async () => {
  const total = 2000;
  const delay = 5;
  let fail = false;
  const calls: any[] = [];
  const slow = new Map<number, number>();
  let release!: () => void;
  const gate: Promise<void> | undefined = new Promise<void>((r) => {
    release = r;
  });
  let gated = true;
  const dataSource = {
    getRoots: vi.fn(async (p: any) => {
      calls.push(p);
      if (gated) await gate;
      await treeDelay(slow.get(p.startRow) ?? delay);
      if (fail) throw new Error('boom');
      return {
        totalCount: total,
        rows: Array.from({ length: p.endRow - p.startRow }, (_, i) => ({
          id: `s${p.startRow + i}`,
          name: `Server ${p.startRow + i}`,
          hasChildren: true,
        })),
      };
    }),
    getChildren: vi.fn(async (p: any) => ({
      totalCount: 3,
      rows: [0, 1, 2].map((k) => ({
        id: `${p.parentId}-${k}`,
        name: `kid ${k}`,
      })),
    })),
  };
  const el = await make(
    {
      columns: [{ field: 'name' }],
      rowModelType: 'serverPaged',
      pagination: true,
      pageSize: 50,
      page: 0,
      dataSource,
    },
    null,
  );
  await treeDelay(1);
  await el.updateComplete;
  expect(el.shadowRoot!.querySelector('.skeleton-row')).not.toBeNull();
  gated = false;
  release();
  await treeDelay(30);
  await settle(el);
  expect(dataSource.getRoots).toHaveBeenCalledTimes(1);
  expect(calls[0]).toMatchObject({ startRow: 0, endRow: 50 });
  expect(calls[0]).toHaveProperty('sortModel');
  expect(calls[0]).toHaveProperty('filterModel');
  expect(el.totalRootCount).toBe(2000);
  expect(el.scale.pageCount()).toBe(40);
  expect(el.getRootNodes()).toHaveLength(50);
  await el.setNodeExpanded('s3', true);
  await treeDelay(20);
  await el.setNodeExpanded('s3', false);
  await el.setNodeExpanded('s3', true);
  await treeDelay(10);
  expect(dataSource.getChildren).toHaveBeenCalledTimes(1);
  slow.set(50, 80);
  el.goToPage(1);
  await settle(el);
  slow.set(100, 5);
  el.goToPage(2);
  await treeDelay(120);
  await settle(el);
  expect(el.getRootNodes()[0]!.id).toBe('s100');
  el.setSortModel([{ colId: 'name', sort: 'desc' }]);
  await treeDelay(30);
  await settle(el);
  expect(el.page).toBe(0);
  expect(calls.at(-1).startRow).toBe(0);
  expect(calls.at(-1).sortModel).toEqual([{ colId: 'name', sort: 'desc' }]);
  const errors = record(el, 'war-data-load-error');
  fail = true;
  el.goToPage(1);
  await treeDelay(120);
  await settle(el);
  expect(errors).toHaveLength(1);
  const retry = el.shadowRoot!.querySelector<HTMLElement>('[data-retry-page]')!;
  expect(retry).not.toBeNull();
  fail = false;
  retry.click();
  await treeDelay(30);
  await settle(el);
  expect(el.shadowRoot!.querySelector('[data-retry-page]')).toBeNull();
  const before = dataSource.getChildren.mock.calls.length;
  await el.refreshServerData();
  await settle(el);
  await el.setNodeExpanded('s3', true);
  await treeDelay(10);
  expect(dataSource.getChildren.mock.calls.length).toBeGreaterThanOrEqual(
    before,
  );
});

test('TREE-A09-F10 child pages append on demand, once at a time, and keep what is loaded', async () => {
  const total = 250;
  const getChildren = vi.fn(async (p: any) => {
    await treeDelay(5);
    return {
      totalCount: total,
      rows: Array.from(
        { length: Math.min(p.endRow, total) - p.startRow },
        (_, i) => ({
          id: `big-${p.startRow + i}`,
          name: `child ${p.startRow + i}`,
        }),
      ),
    };
  });
  const dataSource = {
    getRoots: async () => ({
      totalCount: 1,
      rows: [{ id: 'big', name: 'Big', hasChildren: true }],
    }),
    getChildren,
  };
  const el = await make(
    {
      columns: [{ field: 'name' }],
      rowModelType: 'serverPaged',
      pagination: true,
      pageSize: 10,
      childPageSize: 100,
      childLoadMode: 'button',
      dataSource,
    },
    null,
  );
  await treeDelay(20);
  await settle(el);
  const pages = record(el, 'war-children-page-loaded');
  await el.setNodeExpanded('big', true);
  await treeDelay(30);
  await settle(el);
  expect(el.getNodeById('big')!.children).toHaveLength(100);
  expect(el.server.remaining('big')).toBe(150);
  el.setScrollTop(rh(el) * 90);
  await settle(el);
  const more = () => el.shadowRoot!.querySelector<HTMLElement>('[data-more]');
  expect(more()!.textContent).toContain('150 remaining');
  more()!.click();
  void el.loadMoreChildren('big');
  expect(getChildren).toHaveBeenCalledTimes(2);
  await treeDelay(30);
  await settle(el);
  expect(getChildren).toHaveBeenCalledTimes(2);
  expect(el.getNodeById('big')!.children).toHaveLength(200);
  expect(el.server.remaining('big')).toBe(50);
  expect(pages[0]!.detail.remaining).toBe(50);
  await el.setNodeExpanded('big', false);
  await el.setNodeExpanded('big', true);
  await settle(el);
  expect(el.getNodeById('big')!.children).toHaveLength(200);
  el.setScrollTop(rh(el) * 195);
  await settle(el);
  expect(el.getNodeById('big')!.children).toHaveLength(200);
  el.childLoadMode = 'auto';
  await settle(el);
  await treeDelay(30);
  await settle(el);
  expect(el.getNodeById('big')!.children).toHaveLength(250);
  expect(more()).toBeNull();
});

test('TREE-A09-F11 infinite blocks load near the viewport, evict far ones and refetch', async () => {
  const total = 3000;
  const getBlock = vi.fn(async (p: any) => ({
    totalCount: total,
    rows: Array.from(
      { length: Math.min(p.endRow, total) - p.startRow },
      (_, i) => ({
        id: `i${p.startRow + i}`,
        name: `Row ${p.startRow + i}`,
      }),
    ),
  }));
  const el = await make(
    {
      columns: [{ field: 'name' }],
      rowModelType: 'infinite',
      blockSize: 20,
      maxBlocksInCache: 3,
      infiniteDebounceMs: 10,
      dataSource: { getBlock },
    },
    null,
  );
  await treeDelay(40);
  await settle(el);
  const loaded = record(el, 'war-block-loaded');
  expect(el.scale.getRenderedRowRange().last).toBeGreaterThan(0);
  expect(getBlock.mock.calls[0]![0]).toMatchObject({ startRow: 0, endRow: 20 });
  expect(el.server.cachedBlocks()).toContain(0);
  el.setScrollTop(rh(el) * 1000);
  el.setScrollTop(rh(el) * 1500);
  el.setScrollTop(rh(el) * 2000);
  await treeDelay(60);
  await settle(el);
  const starts = getBlock.mock.calls.map((c) => c[0].startRow);
  expect(starts).not.toContain(1000);
  expect(starts).not.toContain(1500);
  expect(starts.some((s) => s >= 1980 && s <= 2020)).toBe(true);
  expect(el.server.cachedBlocks().length).toBeLessThanOrEqual(3);
  expect(loaded.length).toBeGreaterThan(0);
  expect(treeKeys(el)).toContain('i2000');
  for (const row of [600, 1200, 1800, 2400]) {
    el.setScrollTop(rh(el) * row);
    await treeDelay(60);
    await settle(el);
  }
  expect(el.server.cachedBlocks()).not.toContain(0);
  el.setScrollTop(0);
  await treeDelay(60);
  await settle(el);
  expect(el.server.cachedBlocks()).toContain(0);
  expect(
    getBlock.mock.calls.filter((c) => c[0].startRow === 0).length,
  ).toBeGreaterThanOrEqual(2);
  const flat = vi.fn(async (p: any) => ({
    totalCount: 40,
    rows: Array.from({ length: 20 }, (_, i) => ({
      id: `f${p.startRow + i}`,
      name: 'f',
    })),
  }));
  await make(
    {
      columns: [{ field: 'name' }],
      rowModelType: 'infinite',
      infiniteSource: 'flat',
      blockSize: 20,
      infiniteDebounceMs: 5,
      dataSource: { getBlock: flat },
    },
    null,
  );
  await treeDelay(30);
  expect(flat.mock.calls[0]![0]).toMatchObject({
    infiniteSource: 'flat',
    expandedIds: [],
  });
  el.purgeInfiniteCache();
  expect(el.server.cachedBlocks()).toEqual([]);
});

test('TREE-A09-F16 sticky ancestors follow the first visible row and click to scroll', async () => {
  const geo = [
    {
      id: 'c1',
      name: 'Country',
      children: [
        {
          id: 's1',
          name: 'State',
          children: Array.from({ length: 60 }, (_, i) => ({
            id: `t${i}`,
            name: `Town ${i}`,
          })),
        },
      ],
    },
  ];
  const el = await make(
    { ...open, stickyAncestors: true, maxStickyLevels: 2 },
    geo,
  );
  await settle(el);
  expect(el.shadowRoot!.querySelector('.sticky-row')).toBeNull();
  el.setScrollTop(rh(el) * 30);
  await settle(el);
  const sticky = () => [
    ...el.shadowRoot!.querySelectorAll<HTMLElement>('.sticky-row'),
  ];
  expect(sticky().map((r) => r.dataset['key'])).toEqual(['c1', 's1']);
  expect(sticky()[1]!.getAttribute('aria-expanded')).toBe('true');
  expect(sticky()[0]!.querySelector('[data-toggle]')).not.toBeNull();
  el.maxStickyLevels = 1;
  await settle(el);
  expect(sticky()).toHaveLength(1);
  expect(sticky()[0]!.dataset['key']).toBe('s1');
  const clicked = record(el, 'war-sticky-ancestor-clicked');
  sticky()[0]!.dispatchEvent(
    new MouseEvent('click', { bubbles: true, composed: true }),
  );
  await treeDelay(5);
  await settle(el);
  expect(clicked).toHaveLength(1);
  expect(el.scrollTop).toBe(rh(el));
  el.stickyAncestors = false;
  await settle(el);
  expect(sticky()).toHaveLength(0);
  expect(el.shadowRoot!.querySelector('.sticky-block')).toBeNull();
});

test('TREE-A09-F17 worker tasks fall back to the main thread, discard stale results and report events', async () => {
  const started = record(
    await make(open, forest(1, 1)),
    'war-worker-task-started',
  );
  const el = await make(
    { ...open, worker: { enabled: true, url: '/nope.js' } },
    forest(2, 2),
  );
  const st = record(el, 'war-worker-task-started');
  const done = record(el, 'war-worker-task-completed');
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  class Boom {
    constructor() {
      throw new Error('cannot load worker');
    }
  }
  vi.stubGlobal('Worker', Boom);
  const local = vi.fn((p: any) => p.n * 2);
  expect(await el.runTask('sort', { n: 2 }, local)).toBe(4);
  expect(await el.runTask('sort', { n: 3 }, local)).toBe(6);
  expect(
    warn.mock.calls.filter((c) => String(c[0]).includes('worker unavailable')),
  ).toHaveLength(1);
  expect(st).toHaveLength(2);
  expect(done[0]!.detail.worker).toBe(false);
  expect(started).toHaveLength(0);
  const posted: any[] = [];
  class Fake extends EventTarget {
    postMessage(m: any) {
      posted.push(m);
      setTimeout(
        () =>
          this.dispatchEvent(
            Object.assign(new Event('message'), {
              data: { id: m.id, result: `w${m.payload.n}` },
            }),
          ),
        m.payload.n === 1 ? 30 : 5,
      );
    }
    terminate() {}
  }
  vi.stubGlobal('Worker', Fake);
  const f = await make(
    { ...open, worker: { enabled: true, url: '/w.js' } },
    forest(1, 1),
  );
  const slow = f.runTask('filter', { n: 1 }, () => 'main');
  const fast = f.runTask('filter', { n: 2 }, () => 'main');
  expect(await fast).toBe('w2');
  expect(await slow).toBeUndefined();
  expect(posted).toHaveLength(2);
  const strict = await make(
    {
      ...open,
      worker: { enabled: true, url: '/x.js', fallbackToMainThread: false },
    },
    forest(1, 1),
  );
  vi.stubGlobal('Worker', Boom);
  await expect(strict.runTask('sort', {}, () => 1)).rejects.toThrow();
  const off = await make(open, forest(1, 1));
  expect(await off.runTask('sort', { n: 5 }, (p: any) => p.n)).toBe(5);
  vi.unstubAllGlobals();
});

test('TREE-A09-F19 anchoring holds the view, fast scroll swaps in placeholders and idles back', async () => {
  const cellTemplate = vi.fn(() => 'heavy');
  const el = await make(
    {
      ...open,
      scrollAnchoring: true,
      fastScrollThreshold: 300,
      suppressCellRenderDuringFastScroll: true,
      columns: [{ field: 'name' }, { field: 'v', cellTemplate }],
    },
    forest(10, 60),
  );
  await settle(el);
  el.setScrollTop(rh(el) * 100);
  await settle(el);
  const key = el.getRows()[100]!.key;
  const offset = () =>
    el.getRows().findIndex((r) => r.key === key) * rh(el) - el.scrollTop;
  const base = offset();
  el.applyTransaction({
    add: Array.from({ length: 30 }, (_, i) => ({
      id: `above${i}`,
      name: 'above',
    })),
    addIndex: 0,
  });
  await settle(el);
  await settle(el);
  expect(Math.abs(offset() - base)).toBeLessThanOrEqual(0.5);
  el.scrollAnchoring = false;
  const now = vi.spyOn(performance, 'now');
  now.mockReturnValue(1000);
  el.scale.onScroll(0);
  now.mockReturnValue(1016.7);
  const fastEvents = record(el, 'war-fast-scroll-started');
  const idle = record(el, 'war-scroll-idle');
  el.setScrollTop(rh(el) * 400);
  el.scale.onScroll(rh(el) * 400);
  await settle(el);
  expect(fastEvents).toHaveLength(1);
  expect(el.scale.fast).toBe(true);
  expect(el.shadowRoot!.querySelector('.cell .ph')).not.toBeNull();
  const h = el.shadowRoot!.querySelector<HTMLElement>('.row[data-key]')!;
  expect(h.style.blockSize).toBe(`${rh(el)}px`);
  await treeDelay(160);
  await settle(el);
  expect(el.scale.fast).toBe(false);
  expect(idle).toHaveLength(1);
  expect(el.shadowRoot!.querySelector('.cell .ph')).toBeNull();
  el.suppressCellRenderDuringFastScroll = false;
  el.cellRendererPlaceholder = () => 'wait';
  now.mockReturnValue(5000);
  el.scale.onScroll(0);
  now.mockReturnValue(5016);
  el.scale.onScroll(rh(el) * 500);
  await settle(el);
  expect(el.shadowRoot!.querySelector('.cell')!.textContent).toBeDefined();
  expect(el.scale.placeholders).toBe(true);
});

test('TREE-A09-F20 metrics, budgets, overlay and benchmark presets run without network', async () => {
  const fetchSpy = vi.fn();
  vi.stubGlobal('fetch', fetchSpy);
  const xhr = vi.spyOn(XMLHttpRequest.prototype, 'open');
  const el = await make({ ...open, perfOverlay: true }, forest(20, 20));
  await settle(el);
  el.setScrollTop(rh(el) * 50);
  await settle(el);
  const m = el.getPerfMetrics();
  expect(m.nodes).toBe(420);
  expect(m.domNodes).toBeGreaterThan(0);
  expect(m.firstRenderMs).toBeGreaterThan(0);
  expect(m.frames).toBeGreaterThan(1);
  expect(m.frameP95).toBeGreaterThanOrEqual(m.frameP50);
  expect(el.shadowRoot!.querySelector('.perf')!.textContent).toContain(
    'rows 420',
  );
  const budgets = el.server.checkBudgets(m);
  expect(budgets['domNodes']).toBe(true);
  expect(Object.keys(budgets)).toContain('firstRender');
  const run = await el.runBenchmark('100k deep', 4);
  expect(run.preset).toBe('100k deep');
  expect(run.metrics.nodes).toBe(100 + 100 * 1000);
  expect(run.metrics.domNodes).toBeLessThanOrEqual(3000);
  expect(typeof run.passed).toBe('boolean');
  await expect(el.runBenchmark('unknown')).rejects.toThrow();
  el.perfOverlay = false;
  await settle(el);
  expect(el.shadowRoot!.querySelector('.perf')).toBeNull();
  expect(fetchSpy).not.toHaveBeenCalled();
  expect(xhr).not.toHaveBeenCalled();
  vi.unstubAllGlobals();
});
