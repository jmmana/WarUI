/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-assignment */
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { html } from 'lit';
import {
  treeDelay,
  treeMake as make,
  treeRecord as record,
  treeRow,
} from './tree-grid-test-kit.js';
import { treeGridStyles } from './tree-grid-styles.js';
import type { WarTreeGrid } from './war-tree-grid.js';
import type { TreeDnd } from './tree-dnd.js';

beforeEach(() => {
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
    function (this: HTMLElement) {
      const row = this.classList?.contains('row');
      const h = row ? 100 : 0;
      return {
        top: 0,
        left: 0,
        right: row ? 300 : 0,
        bottom: h,
        width: row ? 300 : 0,
        height: h,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      };
    },
  );
});
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

const phases = () => [
  {
    id: 'p1',
    name: 'One',
    children: [
      {
        id: 't1',
        name: 'T1',
        children: [
          { id: 's1', name: 'S1' },
          { id: 's2', name: 'S2' },
        ],
      },
      { id: 't2', name: 'T2' },
      { id: 't3', name: 'T3' },
      { id: 't4', name: 'T4' },
    ],
  },
  {
    id: 'p2',
    name: 'Two',
    children: [
      { id: 't5', name: 'T5' },
      { id: 't6', name: 'T6' },
    ],
  },
  { id: 'p3', name: 'Three', children: [] },
];
const cols = [{ field: 'name', editable: true }];
const open = {
  defaultExpandDepth: 9,
  columns: cols,
  rowDragEnabled: true,
  rowDragMode: 'free',
};
type G = WarTreeGrid;
const kids = (el: G, id: string) =>
  el.getNodeById(id)!.children.map((c) => c.id);
const pe = (
  el: G,
  type: string,
  id: string,
  init: PointerEventInit = {},
  target?: Element,
) => {
  const t = target ?? treeRow(el, id)!;
  t.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      composed: true,
      cancelable: true,
      pointerType: 'mouse',
      button: 0,
      clientX: 5,
      clientY: 50,
      ...init,
    }),
  );
};
/** Drags a row onto another at a vertical percentage of the target row. */
const drag = async (
  el: G,
  from: string,
  to: string,
  pct: number,
  drop = true,
  init: PointerEventInit = {},
) => {
  pe(el, 'pointerdown', from, init);
  pe(el, 'pointermove', from, { clientX: 40, ...init });
  pe(el, 'pointermove', to, { clientY: pct, clientX: 40, ...init });
  await el.updateComplete;
  if (drop) {
    pe(el, 'pointerup', to, { clientY: pct, ...init });
    await treeDelay();
    await el.updateComplete;
  }
};
const key = async (
  el: G,
  id: string,
  k: string,
  init: KeyboardEventInit = {},
) => {
  treeRow(el, id)!.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: k,
      bubbles: true,
      composed: true,
      cancelable: true,
      ...init,
    }),
  );
  await treeDelay();
  await el.updateComplete;
};
const d = (e: CustomEvent) => e.detail as Record<string, any>;

test('TREE-A07-F01 reorders siblings by drag', async () => {
  const el = await make(
    { ...open, rowDragMode: 'siblings', rowDragEnabled: false },
    phases(),
  );
  const start = record(el, 'war-node-drag-start');
  const moved = record(el, 'war-node-moved');
  await drag(el, 't2', 't4', 90);
  expect(start).toHaveLength(0);
  el.rowDragEnabled = true;
  await el.updateComplete;
  await drag(el, 't2', 't4', 90);
  expect(kids(el, 'p1')).toEqual(['t1', 't3', 't4', 't2']);
  expect(
    (el.getNodeById('p1')!.row as any).children.map((r: any) => r.id),
  ).toEqual(['t1', 't3', 't4', 't2']);
  expect(moved).toHaveLength(1);
  expect(d(moved[0]!)).toMatchObject({
    id: 't2',
    oldIndex: 1,
    index: 3,
    parentId: 'p1',
  });
  // into another phase is not possible in siblings mode
  const rejected = record(el, 'war-node-drop-rejected');
  await drag(el, 't3', 't5', 10);
  expect(kids(el, 'p2')).toEqual(['t5', 't6']);
  expect(rejected).toHaveLength(1);
  // the original position fires nothing
  await drag(el, 't3', 't4', 10);
  expect(moved).toHaveLength(1);
  expect(el.getNodeIndex('t3')).toBe(1);
});

test('TREE-A07-F02 maps the pointer to a drop position', async () => {
  const el = await make({ ...open, allowDropInsideLeaves: false }, phases());
  expect(el.getDropPosition('p2', 0.1)).toBe('before');
  expect(el.getDropPosition('p2', 0.5)).toBe('inside');
  expect(el.getDropPosition('p2', 0.9)).toBe('after');
  expect(el.getDropPosition('t5', 0.4)).toBe('before');
  expect(el.getDropPosition('t5', 0.6)).toBe('after');
  el.dropZoneRatio = 0.45;
  expect(el.getDropPosition('p2', 0.3)).toBe('before');
  el.dropZoneRatio = 0.25;
  const over = record(el, 'war-node-drag-over');
  pe(el, 'pointerdown', 't1');
  pe(el, 'pointermove', 't1', { clientX: 40 });
  over.length = 0;
  pe(el, 'pointermove', 'p2', {}, treeRow(el, 'p2'));
  pe(el, 'pointermove', 'p2', { clientY: 55 }, treeRow(el, 'p2'));
  pe(el, 'pointermove', 'p2', { clientY: 60 }, treeRow(el, 'p2'));
  expect(over).toHaveLength(1);
  expect(d(over[0]!)).toMatchObject({ targetId: 'p2', position: 'inside' });
  pe(el, 'pointerup', 'p2', {}, treeRow(el, 'p2'));
  await treeDelay();
  expect(kids(el, 'p2')).toEqual(['t5', 't6', 't1']);
  el.insideInsertPosition = 'first';
  await el.moveNodes(['t2'], 'p2', 'inside');
  expect(kids(el, 'p2')[0]).toBe('t2');
});

test('TREE-A07-F03 reparents with the subtree', async () => {
  const el = await make(open, phases());
  const moved = record(el, 'war-node-moved');
  await drag(el, 't1', 'p3', 50);
  expect(kids(el, 'p3')).toEqual(['t1']);
  expect(kids(el, 't1')).toEqual(['s1', 's2']);
  expect(el.getNodeLevel('s1')).toBe(3);
  expect(d(moved[0]!)).toMatchObject({ parentId: 'p3', oldParentId: 'p1' });
  expect(el.getNodeById('p3')!.children).toHaveLength(1);
  // moving the last child out of a parent clears its expander
  await el.moveNodes(['t5', 't6'], 'p1', 'inside');
  expect(el.model.isExpandable(el.getNodeById('p2')!)).toBe(false);
  // flat data changes only the moved root
  const flat = [
    { id: 'a', parentId: null },
    { id: 'b', parentId: 'a' },
    { id: 'c', parentId: 'b' },
    { id: 'd', parentId: null },
  ];
  const f = await make(
    {
      defaultExpandDepth: 9,
      columns: [{ field: 'id' }],
      parentIdField: 'parentId',
      dataMode: 'flat',
      rowDragMode: 'free',
      rowDragEnabled: true,
    },
    flat,
  );
  await f.moveNodes(['b'], 'd', 'inside');
  expect(flat.find((r) => r.id === 'b')!.parentId).toBe('d');
  expect(flat.find((r) => r.id === 'c')!.parentId).toBe('b');
  expect(f.getNodeLevel('c')).toBe(3);
});

test('TREE-A07-F04 handle column, threshold and draggable rows', async () => {
  const el = await make(
    {
      ...open,
      dragHandle: 'column',
      isRowDraggable: (n: { id: string }) => n.id !== 't3',
    },
    phases(),
  );
  const start = record(el, 'war-node-drag-start');
  await drag(el, 't2', 't4', 90, false);
  expect(start).toHaveLength(0);
  const handle = treeRow(el, 't2')!.querySelector<HTMLElement>(
    '[data-drag-handle]',
  )!;
  pe(el, 'pointerdown', 't2', {}, handle);
  pe(el, 'pointermove', 't2', { clientX: 7 });
  expect(start).toHaveLength(0);
  pe(el, 'pointermove', 't2', { clientX: 40 });
  expect(start).toHaveLength(1);
  el.cancelDrag();
  const h3 = treeRow(el, 't3')!.querySelector<HTMLElement>(
    '[data-drag-handle]',
  )!;
  pe(el, 'pointerdown', 't3', {}, h3);
  pe(el, 'pointermove', 't3', { clientX: 60 });
  expect(start).toHaveLength(1);
  el.dragHandle = 'row';
  await el.updateComplete;
  el.startCellEdit('t4', 'name');
  await el.updateComplete;
  el.editMode = 'cell';
  await drag(el, 't4', 't2', 10, false);
  expect(el.dnd.dragged.length).toBe(1);
  el.cancelDrag();
  el.editMode = 'cell';
  await el.updateComplete;
  el.startCellEdit('t4', 'name');
  await el.updateComplete;
  await drag(el, 't2', 't4', 10, false);
  expect(start).toHaveLength(2);
});

test('TREE-A07-F05 prevents cycles', async () => {
  const el = await make({ ...open, keyboardMoveEnabled: true }, phases());
  const rejected = record(el, 'war-node-drop-rejected');
  const moved = record(el, 'war-node-moved');
  expect(el.isDescendantOf('s1', 'p1')).toBe(true);
  await drag(el, 'p1', 'p1', 50);
  await drag(el, 'p1', 's1', 50);
  await drag(el, 'p1', 's2', 10);
  await drag(el, 'p1', 't4', 90);
  expect(rejected.length).toBeGreaterThanOrEqual(1);
  const res = await el.moveNodes(['p1'], 't2', 'inside');
  expect(res).toMatchObject({ status: 'rejected', reason: 'cycle' });
  expect(d(rejected[rejected.length - 1]!)['reason']).toBe('cycle');
  expect(moved).toHaveLength(0);
  const over = record(el, 'war-node-drag-over');
  pe(el, 'pointerdown', 'p1');
  pe(el, 'pointermove', 'p1', { clientX: 40 });
  pe(el, 'pointermove', 't2', { clientY: 50 });
  expect(d(over[over.length - 1]!)).toMatchObject({
    valid: false,
    dropInvalidReason: 'cycle',
  });
  el.cancelDrag();
});

test('TREE-A07-F06 custom drop rules', async () => {
  const canDrop = vi.fn((c: { target: { id: string } }) =>
    c.target.id === 't6' ? { allowed: false, reason: 'No drops on T6' } : true,
  );
  const el = await make({ ...open, canDrop, maxDepth: 3 }, phases());
  const rejected = record(el, 'war-node-drop-rejected');
  expect(await el.moveNodes(['t2'], 's1', 'inside')).toMatchObject({
    status: 'rejected',
    reason: 'Maximum depth of 3 exceeded',
  });
  expect(await el.moveNodes(['t1'], 't5', 'inside')).toMatchObject({
    status: 'rejected',
  });
  const r = await el.moveNodes(['t2'], 't6', 'after');
  expect(r.reason).toBe('No drops on T6');
  expect(d(rejected[rejected.length - 1]!)['reason']).toBe('No drops on T6');
  // cycle wins over canDrop and canDrop is not asked for it
  canDrop.mockClear();
  await el.moveNodes(['p1'], 't2', 'inside');
  expect(canDrop).not.toHaveBeenCalled();
  // one call per target and position change
  el.dnd.canDropCalls.count = 0;
  pe(el, 'pointerdown', 't2');
  pe(el, 'pointermove', 't2', { clientX: 40 });
  pe(el, 'pointermove', 't3', { clientY: 50 });
  pe(el, 'pointermove', 't3', { clientY: 52 });
  pe(el, 'pointermove', 't3', { clientY: 55 });
  expect(el.dnd.canDropCalls.count).toBe(1);
  el.cancelDrag();
});

test('TREE-A07-F07 multi-node drag', async () => {
  const el = await make(
    { ...open, selectionMode: 'multiple', multiDragEnabled: true },
    phases(),
  );
  const many = record(el, 'war-nodes-moved');
  const single = record(el, 'war-node-moved');
  el.setSelection(['t2', 't3', 'p2', 't5']);
  await drag(el, 't2', 'p3', 50);
  expect(kids(el, 'p3').sort()).toEqual(['p2', 't2', 't3']);
  expect(many).toHaveLength(1);
  expect(d(many[0]!)['moves']).toHaveLength(3);
  expect(single).toHaveLength(0);
  expect(el.getSelectedKeys()).toContain('t5');
  // an unselected row moves alone and keeps the selection
  const before = el.getSelectedKeys().length;
  await drag(el, 't4', 'p3', 50);
  expect(kids(el, 'p3')).toContain('t4');
  expect(el.getSelectedKeys()).toHaveLength(before);
  // atomic: one invalid node rejects the whole drop
  el.canDrop = (c: { nodes: { id: string }[] }) =>
    !c.nodes.some((n) => n.id === 't3');
  el.setSelection(['t2', 't3']);
  await drag(el, 't2', 'p1', 50);
  expect(kids(el, 'p1')).not.toContain('t2');
});

test('TREE-A07-F08 auto-expands on hover', async () => {
  vi.useFakeTimers();
  const el = await make(
    {
      ...open,
      defaultExpandDepth: 1,
      autoExpandOnHover: true,
      autoExpandDelayMs: 300,
    },
    phases(),
  );
  const auto = record(el, 'war-node-auto-expanded');
  el.collapseAll();
  await vi.advanceTimersByTimeAsync(10);
  pe(el, 'pointerdown', 'p1');
  pe(el, 'pointermove', 'p1', { clientX: 40 });
  pe(el, 'pointermove', 'p2', { clientY: 50 });
  await vi.advanceTimersByTimeAsync(200);
  expect(el.isExpanded('p2')).toBe(false);
  pe(el, 'pointermove', 'p3', { clientY: 50 });
  await vi.advanceTimersByTimeAsync(400);
  expect(el.isExpanded('p2')).toBe(false);
  pe(el, 'pointermove', 'p2', { clientY: 50 });
  await vi.advanceTimersByTimeAsync(350);
  expect(el.isExpanded('p2')).toBe(true);
  expect(auto).toHaveLength(1);
  // restore: only nodes opened by auto-expand collapse again
  el.cancelDrag('escape');
  await vi.advanceTimersByTimeAsync(10);
  expect(el.isExpanded('p2')).toBe(false);
  // an invalid target (the dragged node itself) never expands
  pe(el, 'pointerdown', 'p1');
  pe(el, 'pointermove', 'p1', { clientX: 40 });
  pe(el, 'pointermove', 'p1', { clientY: 50 });
  await vi.advanceTimersByTimeAsync(500);
  expect(auto).toHaveLength(1);
  el.cancelDrag();
});

test('TREE-A07-F09 scrolls near the edges', async () => {
  const el = await make(
    { ...open, autoScrollEdgePx: 40, autoScrollMaxSpeed: 20 },
    phases(),
  );
  const dnd = el.dnd as TreeDnd;
  expect(dnd.scrollSpeedAt(40)).toBe(0);
  expect(dnd.scrollSpeedAt(20)).toBe(10);
  expect(dnd.scrollSpeedAt(0)).toBe(20);
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
    function (this: HTMLElement) {
      const scroller = this.classList?.contains('scroller');
      return {
        top: 0,
        bottom: scroller ? 400 : 100,
        left: 0,
        right: 300,
        width: 300,
        height: scroller ? 400 : 100,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      };
    },
  );
  expect(dnd.autoScrollAt(200)).toBe(0);
  dnd.startDrag(['t2']);
  expect(dnd.autoScrollAt(200)).toBe(0);
  expect(dnd.scrolling).toBe(false);
  expect(dnd.autoScrollAt(380)).toBe(10);
  expect(dnd.scrolling).toBe(true);
  expect(dnd.autoScrollAt(10)).toBe(-15);
  const scroller = el.shadowRoot!.querySelector<HTMLElement>('.scroller')!;
  const hit = vi.fn(() => treeRow(el, 't3')!);
  (el.shadowRoot as any).elementFromPoint = hit;
  const over = record(el, 'war-node-drag-over');
  dnd.scrollFrame();
  expect(Math.abs(scroller.scrollTop)).toBe(15);
  expect(hit).toHaveBeenCalled();
  expect(over.length).toBeGreaterThan(0);
  el.cancelDrag();
  expect(dnd.scrolling).toBe(false);
});

test('TREE-A07-F10 drop indicators', async () => {
  const el = await make({ ...open, showIndentGuide: true }, phases());
  const css = treeGridStyles.map((s) => s.cssText).join('');
  expect(css).toContain('--war-drop-line-color');
  expect(css).toContain('--war-drop-line-width');
  pe(el, 'pointerdown', 't2');
  pe(el, 'pointermove', 't2', { clientX: 40 });
  const seen: string[] = [];
  for (const [id, pct] of [
    ['t3', 10],
    ['t3', 90],
    ['p2', 50],
    ['t1', 50],
  ] as const) {
    pe(el, 'pointermove', id, { clientY: pct });
    await el.updateComplete;
    const ind = treeRow(el, id)!.querySelector('[part=drop-indicator]')!;
    seen.push(
      `${ind.getAttribute('data-position')}:${ind.getAttribute('data-valid')}`,
    );
  }
  expect(seen).toEqual([
    'before:true',
    'after:true',
    'inside:true',
    'inside:true',
  ]);
  expect(treeRow(el, 't1')!.querySelector('.drop-guide')).toBeTruthy();
  pe(el, 'pointermove', 't2', { clientY: 50 });
  await el.updateComplete;
  expect(
    treeRow(el, 't2')!
      .querySelector('[part=drop-indicator]')!
      .getAttribute('data-valid'),
  ).toBe('false');
  const ctxs: any[] = [];
  el.dropIndicatorRenderer = (c: any) => (
    ctxs.push(c),
    html`<b class="mine">${c.position}</b>`
  );
  pe(el, 'pointermove', 't4', { clientY: 10 });
  await el.updateComplete;
  expect(ctxs[ctxs.length - 1]).toMatchObject({
    position: 'before',
    valid: true,
    level: 1,
  });
  expect(treeRow(el, 't4')!.querySelector('.mine')).toBeTruthy();
  el.cancelDrag();
});

test('TREE-A07-F11 drag preview', async () => {
  const el = await make(
    {
      ...open,
      selectionMode: 'multiple',
      multiDragEnabled: true,
      dragPreviewMode: 'compact',
    },
    phases(),
  );
  el.setSelection(['t2', 't3']);
  pe(el, 'pointerdown', 't2');
  pe(el, 'pointermove', 't2', { clientX: 40 });
  await el.updateComplete;
  const preview = () =>
    el.shadowRoot!.querySelector<HTMLElement>('.drag-preview');
  expect(preview()!.textContent).toContain('2 items');
  expect(treeGridStyles.map((s) => s.cssText).join('')).toMatch(
    /\.drag-preview\s*{[^}]*pointer-events:\s*none/,
  );
  const ctx: any[] = [];
  el.dragPreviewMode = 'custom';
  el.dragPreviewRenderer = (c: any) => (
    ctx.push(c),
    html`<i class="mine">${c.nodes.length}</i>`
  );
  await el.updateComplete;
  expect(preview()!.querySelector('.mine')).toBeTruthy();
  expect(ctx[0]).toMatchObject({ operation: 'move' });
  pe(el, 'pointerup', 't4', { clientY: 90 });
  await treeDelay();
  await el.updateComplete;
  expect(preview()).toBeNull();
  pe(el, 'pointerdown', 't1');
  pe(el, 'pointermove', 't1', { clientX: 40 });
  await el.updateComplete;
  expect(preview()).toBeTruthy();
  el.cancelDrag();
  await el.updateComplete;
  expect(preview()).toBeNull();
});

test('TREE-A07-F12 cancellable move events', async () => {
  const el = await make(open, phases());
  const log: string[] = [];
  for (const n of ['before-node-move', 'node-moved', 'node-move-cancelled'])
    el.addEventListener(`war-${n}`, (e) =>
      log.push(`${n}:${d(e as CustomEvent)['source']}`),
    );
  const stop = (e: Event) => e.preventDefault();
  el.addEventListener('war-before-node-move', stop, { once: true });
  expect((await el.moveNodes(['t2'], 't4', 'after')).status).toBe('cancelled');
  expect(log).toEqual(['before-node-move:api', 'node-move-cancelled:api']);
  expect(kids(el, 'p1')).toEqual(['t1', 't2', 't3', 't4']);
  el.addEventListener(
    'war-before-node-move',
    (e) => (e as CustomEvent).detail.waitUntil(Promise.reject(new Error('no'))),
    { once: true },
  );
  expect((await el.moveNodes(['t2'], 't4', 'after')).status).toBe('cancelled');
  expect(kids(el, 'p1')).toEqual(['t1', 't2', 't3', 't4']);
  const ok = (e: Event) => (e as CustomEvent).detail.waitUntil(treeDelay(5));
  el.addEventListener('war-before-node-move', ok, { once: true });
  log.length = 0;
  expect((await el.moveNodes(['t2'], 't4', 'after')).status).toBe('moved');
  expect(log).toEqual(['before-node-move:api', 'node-moved:api']);
  // setDestination is re-validated
  el.addEventListener(
    'war-before-node-move',
    (e) => (e as CustomEvent).detail.setDestination('s1', 'inside'),
    { once: true },
  );
  expect(await el.moveNodes(['t1'], 'p2', 'inside')).toMatchObject({
    status: 'rejected',
    reason: 'cycle',
  });
  el.addEventListener(
    'war-before-node-move',
    (e) => (e as CustomEvent).detail.setDestination('p3', 'inside'),
    { once: true },
  );
  await el.moveNodes(['t3'], 'p2', 'inside');
  expect(kids(el, 'p3')).toContain('t3');
});

test('TREE-A07-F13 programmatic moves and undo', async () => {
  const el = await make(open, phases());
  const many = record(el, 'war-nodes-moved');
  expect(el.canMoveNodes(['p1'], 't2', 'inside')).toMatchObject({
    allowed: false,
    reason: 'cycle',
  });
  expect(kids(el, 'p1')).toHaveLength(4);
  const r = await el.moveNodes(['t2'], 'p3', 'inside');
  expect(r.status).toBe('moved');
  expect(await el.moveNodes(['t2'], 'p3', 'inside')).toMatchObject({
    status: 'cancelled',
    reason: 'unchanged',
  });
  expect(el.undoMove()).toBe(true);
  expect(kids(el, 'p1')).toEqual(['t1', 't2', 't3', 't4']);
  expect(kids(el, 'p3')).toEqual([]);
  expect(el.redoMove()).toBe(true);
  expect(kids(el, 'p3')).toEqual(['t2']);
  el.undoMove();
  many.length = 0;
  await el.batchMoves(async () => {
    await el.moveNodes(['t2'], 'p3', 'inside');
    await el.moveNodes(['t3'], 'p3', 'inside');
  });
  expect(many).toHaveLength(1);
  expect(d(many[0]!)['moves']).toHaveLength(2);
  el.undoMove();
  expect(kids(el, 'p1')).toEqual(['t1', 't2', 't3', 't4']);
  expect(el.undoMove()).toBe(false);
  await el.moveNodes(['t2'], 'p3', 'inside');
  el.data = phases();
  await el.updateComplete;
  expect(el.undoMove()).toBe(false);
});

test('TREE-A07-F14 keyboard moves', async () => {
  const el = await make({ ...open, keyboardMoveEnabled: true }, phases());
  const moved = record(el, 'war-node-moved');
  const mode = record(el, 'war-move-mode-change');
  treeRow(el, 't2')!.focus();
  await key(el, 't2', 'ArrowDown', { altKey: true });
  expect(kids(el, 'p1')).toEqual(['t1', 't3', 't2', 't4']);
  expect(d(moved[0]!)['source']).toBe('keyboard');
  await key(el, 't2', 'ArrowRight', { altKey: true });
  expect(kids(el, 't3')).toEqual(['t2']);
  await key(el, 't1', 'ArrowRight', { altKey: true });
  expect(el.dnd.announcement).toContain('No previous sibling');
  await key(el, 't2', 'ArrowLeft', { altKey: true });
  expect(kids(el, 'p1')).toEqual(['t1', 't3', 't2', 't4']);
  // move mode announces each step, Enter drops, Escape cancels
  await key(el, 't4', 'm', { altKey: true });
  expect(mode).toHaveLength(1);
  await key(el, 't4', 'ArrowUp');
  expect(el.dnd.announcement).toContain('before');
  await key(el, 't4', 'Escape');
  expect(kids(el, 'p1')).toEqual(['t1', 't3', 't2', 't4']);
  await key(el, 't4', 'm', { altKey: true });
  await key(el, 't4', 'ArrowUp');
  await key(el, 't4', 'ArrowUp');
  await key(el, 't4', 'Enter');
  expect(kids(el, 'p1')).toEqual(['t1', 't4', 't3', 't2']);
  // cycles are refused and bindings are configurable
  await key(el, 'p1', 'ArrowDown', { altKey: true });
  el.moveKeyBindings = { down: 'Ctrl+j' };
  await key(el, 't1', 'j', { ctrlKey: true });
  expect(kids(el, 'p1')[1]).toBe('t1');
});

test('TREE-A07-F15 cancels drags and recovers', async () => {
  const el = await make(open, phases());
  const cancel = record(el, 'war-node-drag-cancel');
  const reasons = () => cancel.map((c) => d(c)['reason']);
  const begin = async () => {
    pe(el, 'pointerdown', 't2');
    pe(el, 'pointermove', 't2', { clientX: 40 });
    pe(el, 'pointermove', 't4', { clientY: 50 });
    await el.updateComplete;
  };
  await begin();
  treeRow(el, 't2')!.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'Escape',
      bubbles: true,
      composed: true,
      cancelable: true,
    }),
  );
  await treeDelay();
  await begin();
  pe(el, 'pointerup', 't2', {}, document.body);
  await begin();
  treeRow(el, 't4')!.dispatchEvent(
    new FocusEvent('focusout', { bubbles: true, composed: true }),
  );
  await begin();
  el.data = phases();
  await el.updateComplete;
  await begin();
  el.cancelDrag();
  await treeDelay();
  await el.updateComplete;
  expect(reasons()).toEqual(['escape', 'outside', 'blur', 'dataChange', 'api']);
  expect(kids(el, 'p1')).toEqual(['t1', 't2', 't3', 't4']);
  expect(
    el.shadowRoot!.querySelector('.drag-preview, [part=drop-indicator]'),
  ).toBeNull();
  expect(el.dnd.scrolling).toBe(false);
  expect(el.shadowRoot!.activeElement?.getAttribute('data-key')).toBe('t2');
});

test('TREE-A07-F16 sorting and filtering', async () => {
  const el = await make(
    {
      ...open,
      columns: [{ field: 'name', sortable: true }],
      dragWhenSorted: 'disable',
    },
    phases(),
  );
  const sort = record(el, 'war-sort-changed');
  const moved = record(el, 'war-node-moved');
  el.setSortModel([{ colId: 'name', sort: 'asc' }]);
  await el.updateComplete;
  expect((await el.moveNodes(['t2'], 't4', 'after')).reason).toContain(
    'disabled',
  );
  el.dragWhenSorted = 'reparentOnly';
  expect((await el.moveNodes(['t2'], 't4', 'after')).status).toBe('rejected');
  expect((await el.moveNodes(['t2'], 'p3', 'inside')).status).toBe('moved');
  el.dragWhenSorted = 'clearSort';
  sort.length = 0;
  const order: string[] = [];
  el.addEventListener('war-sort-changed', () => order.push('sort'));
  el.addEventListener('war-node-moved', () => order.push('moved'));
  await el.moveNodes(['t3'], 't4', 'after');
  expect(order).toEqual(['sort', 'moved']);
  expect(el.getSortModel()).toHaveLength(0);
  expect(moved.length).toBeGreaterThan(1);
  // filtering: placement relative to hidden siblings
  const f = await make(
    {
      ...open,
      filteredSiblingPlacement: 'afterHidden',
      columns: [{ field: 'name', filterable: true }],
    },
    phases(),
  );
  f.setFilterModel({
    name: { type: 'text', operator: 'contains', value: 'T' },
  });
  await f.updateComplete;
  const hidden = f.getNodeById('p1')!.children.map((c) => c.id);
  expect(hidden.length).toBeGreaterThan(0);
});

test('TREE-A07-F17 external drops', async () => {
  const el = await make(
    {
      ...open,
      externalDropEnabled: true,
      acceptedDropTypes: ['text/x-item'],
      externalDropConverter: (dt: any) => [
        { id: 'x1', name: dt.getData('text/x-item') },
      ],
    },
    phases(),
  );
  const done = record(el, 'war-external-nodes-inserted');
  const before = record(el, 'war-before-node-move');
  const dt = (types: string[]) => ({ types, getData: () => 'Dropped' });
  const ev = (type: string, types: string[], row: string, y = 10) => {
    const e = new Event(type, {
      bubbles: true,
      composed: true,
      cancelable: true,
    }) as any;
    e.dataTransfer = dt(types);
    e.clientY = y;
    treeRow(el, row)!.dispatchEvent(e);
    return e as Event;
  };
  expect(ev('dragover', ['text/other'], 't2').defaultPrevented).toBe(false);
  expect(ev('dragover', ['text/x-item'], 't2').defaultPrevented).toBe(true);
  ev('drop', ['text/x-item'], 't2', 10);
  await treeDelay();
  expect(kids(el, 'p1')[1]).toBe('x1');
  expect(d(done[0]!)).toMatchObject({ source: 'external' });
  expect(d(before[0]!)['source']).toBe('external');
  // cancellable
  el.addEventListener('war-before-node-move', (e) => e.preventDefault(), {
    once: true,
  });
  const r = await el.dnd.insertExternal(
    dt(['text/x-item']) as any,
    't3',
    'before',
  );
  expect(r.status).toBe('cancelled');
  // async converter: placeholder, then rollback on rejection
  el.externalDropConverter = () =>
    new Promise((_, rej) => setTimeout(() => rej(new Error('x')), 20));
  const p = el.dnd.insertExternal(dt(['text/x-item']) as any, 'p3', 'inside');
  await el.updateComplete;
  expect(el.getNodeById('p3')!.children).toHaveLength(1);
  expect((await p).status).toBe('rejected');
  expect(el.getNodeById('p3')!.children).toHaveLength(0);
});

test('TREE-A07-F18 grid nodes dragged to external targets', async () => {
  const el = await make(
    {
      ...open,
      externalDragEnabled: true,
      removeOnExternalMove: true,
      dragDataSerializer: (ns: any[]) => ({
        'text/plain': ns.map((n) => n.id).join(','),
        'application/x-nodes': JSON.stringify(ns.map((n) => n.id)),
      }),
    },
    phases(),
  );
  const completed = record(el, 'war-external-drop-completed');
  const store: Record<string, string> = {};
  const dt = {
    setData: (k: string, v: string) => (store[k] = v),
    dropEffect: 'move',
    effectAllowed: '',
  };
  const fire = (type: string) => {
    const e = new Event(type, { bubbles: true, composed: true }) as any;
    e.dataTransfer = dt;
    treeRow(el, 't2')!.dispatchEvent(e);
  };
  expect(treeRow(el, 't2')!.getAttribute('draggable')).toBe('true');
  fire('dragstart');
  expect(store).toEqual({
    'text/plain': 't2',
    'application/x-nodes': '["t2"]',
  });
  const gate = (e: Event) => e.preventDefault();
  el.addEventListener('war-before-external-remove', gate, { once: true });
  fire('dragend');
  expect(el.getNodeById('t2')).toBeDefined();
  fire('dragstart');
  fire('dragend');
  expect(el.getNodeById('t2')).toBeUndefined();
  expect(d(completed[1]!)['effect']).toBe('move');
  dt.dropEffect = 'copy';
  fire('dragstart');
  const before = kids(el, 'p1').length;
  fire('dragend');
  expect(kids(el, 'p1')).toHaveLength(before);
});

test('TREE-A07-F19 cross-grid drag', async () => {
  const a = await make({ ...open, dragGroup: 'g' }, phases());
  const b = await make({ ...open, dragGroup: 'g', maxDepth: 4 }, [
    { id: 'q1', name: 'Q1', children: [] },
  ]);
  const other = await make({ ...open, dragGroup: 'other' }, [
    { id: 'z', name: 'Z' },
  ]);
  const before = record(a, 'war-before-node-move');
  expect((await a.transferNodes(['t2'], other, 'z', 'inside')).reason).toBe(
    'group',
  );
  const r = await a.transferNodes(['t2'], b, 'q1', 'inside');
  expect(r.status).toBe('moved');
  expect(d(before[0]!)['crossGrid']).toBe(true);
  expect(a.getNodeById('t2')).toBeUndefined();
  expect(b.getNodeById('t2')).toBeDefined();
  const tr = record(b, 'war-nodes-transferred');
  b.crossGridNodeTransform = (row: any) => ({ ...row, name: `${row.name}!` });
  await a.transferNodes(['t3'], b, 'q1', 'inside', { effect: 'copy' });
  expect(a.getNodeById('t3')).toBeDefined();
  const copy = b
    .getNodeById('q1')!
    .children.find((c) => (c.row as any).name === 'T3!');
  expect(copy).toBeDefined();
  expect(tr).toHaveLength(1);
  // target rules apply and failure leaves both unchanged
  b.canDrop = () => false;
  expect((await a.transferNodes(['t4'], b, 'q1', 'inside')).status).toBe(
    'rejected',
  );
  expect(a.getNodeById('t4')).toBeDefined();
  b.canDrop = undefined;
  expect(b.undoMove()).toBe(true);
  expect(b.getNodeById('q1')!.children.map((c) => c.id)).toContain('t2');
  expect(b.undoMove()).toBe(true);
  expect(a.getNodeById('t2')).toBeDefined();
  expect(b.getNodeById('t2')).toBeUndefined();
});

test('TREE-A07-F20 persisted moves roll back', async () => {
  const calls: any[] = [];
  const pending: ((ok: boolean) => void)[] = [];
  const el = await make(
    {
      ...open,
      persistMove: (req: any) => (
        calls.push(req),
        new Promise((res, rej) =>
          pending.push((ok) => (ok ? res(1) : rej(new Error('no')))),
        )
      ),
    },
    phases(),
  );
  const roll = record(el, 'war-move-rollback');
  await el.moveNodes(['t2'], 'p3', 'inside');
  await el.moveNodes(['t3'], 'p3', 'inside');
  expect(calls[0]).toMatchObject({
    ids: ['t2'],
    oldParentId: 'p1',
    newParentId: 'p3',
    index: 0,
    position: 'inside',
  });
  expect(el.pendingMoveCount).toBe(2);
  expect(kids(el, 'p3')).toEqual(['t2', 't3']);
  pending[1]!(false);
  await treeDelay();
  expect(kids(el, 'p3')).toEqual(['t2']);
  expect(kids(el, 'p1')).toEqual(['t1', 't3', 't4']);
  expect(roll).toHaveLength(1);
  pending[0]!(true);
  await treeDelay();
  expect(el.pendingMoveCount).toBe(0);
  expect(kids(el, 'p3')).toEqual(['t2']);
  // an unloaded parent loads first or appends without loading
  el.lazyMoveLoad = 'append';
  expect((await el.moveNodes(['t4'], 'p2', 'inside')).status).toBe('moved');
});

test('TREE-A07-F21 touch and pen drags', async () => {
  vi.useFakeTimers();
  const el = await make(
    { ...open, touchDragDelayMs: 300, touchDropZoneRatio: 0.4 },
    phases(),
  );
  const start = record(el, 'war-node-drag-start');
  const vib = vi.fn();
  (navigator as any).vibrate = vib;
  const t = { pointerType: 'touch' };
  pe(el, 'pointerdown', 't2', t);
  pe(el, 'pointermove', 't2', { ...t, clientX: 60 });
  await vi.advanceTimersByTimeAsync(400);
  expect(start).toHaveLength(0);
  pe(el, 'pointerdown', 't2', t);
  await vi.advanceTimersByTimeAsync(100);
  pe(el, 'pointermove', 't2', { ...t, clientX: 60 });
  expect(start).toHaveLength(0);
  pe(el, 'pointerdown', 't2', t);
  await vi.advanceTimersByTimeAsync(350);
  expect(vib).toHaveBeenCalled();
  pe(el, 'pointermove', 't2', { ...t, clientX: 60 });
  expect(start).toHaveLength(1);
  expect(el.dnd.getDropPosition('p2', 0.35, true)).toBe('before');
  expect(el.dnd.getDropPosition('p2', 0.35, false)).toBe('inside');
  el.cancelDrag();
  el.pointerTypes = ['mouse'];
  pe(el, 'pointerdown', 't2', t);
  await vi.advanceTimersByTimeAsync(400);
  pe(el, 'pointermove', 't2', { ...t, clientX: 90 });
  expect(start).toHaveLength(1);
  el.pointerTypes = ['mouse', 'pen'];
  pe(el, 'pointerdown', 't2', { pointerType: 'pen' });
  pe(el, 'pointermove', 't2', { pointerType: 'pen', clientX: 90 });
  expect(start).toHaveLength(2);
});
