/* eslint-disable @typescript-eslint/no-floating-promises, @typescript-eslint/no-unnecessary-type-assertion, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/require-await, @typescript-eslint/no-unsafe-return, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-assignment */
import { afterEach, expect, test, vi } from 'vitest';
import {
  treeClickToggle,
  treeDelay,
  treeMake as make,
  treeRow,
} from './tree-grid-test-kit.js';
import type { WarTreeGrid } from './war-tree-grid.js';

type G = WarTreeGrid;
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

const org = () => [
  {
    id: 'a',
    name: 'Alpha',
    code: 'A',
    children: [
      {
        id: 'a1',
        name: 'Alpine',
        code: 'A1',
        children: [{ id: 'a1x', name: 'Deep', code: 'X' }],
      },
      { id: 'a2', name: 'Apex', code: 'A2' },
    ],
  },
  {
    id: 'b',
    name: 'Beta',
    code: 'B',
    children: [{ id: 'b1', name: 'Bravo', code: 'B1' }],
  },
  { id: 'c', name: 'Gamma', code: 'C' },
];
const cols = [{ field: 'name' }, { field: 'code' }];
const grid = async (p: Record<string, unknown> = {}, d: unknown = org()) =>
  make({ columns: cols, ...p }, d);
const settle = async (el: G) => {
  await el.updateComplete;
  await el.updateComplete;
  await treeDelay(0);
};
const rowEl = (el: G, id: string) => treeRow(el, id)!;
const exp = (el: G) => [...el.getExpansionState().expanded].sort();
void [rowEl, treeClickToggle];

// ------------------------------------------------------------------ A13-F01
test('TREE-A13-F01 defaults apply on first render, later changes are ignored, remount re-applies', async () => {
  const el = await grid({
    defaultExpandedKeys: ['a', 'b'],
    defaultSelectedKeys: ['c'],
    selectionMode: 'multiple',
  });
  await settle(el);
  expect(exp(el)).toEqual(['a', 'b']);
  expect(el.getSelectedKeys()).toEqual(['c']);
  el.defaultExpandedKeys = ['a1'];
  await settle(el);
  expect(exp(el)).toEqual(['a', 'b']);
  el.remove();
  const again = await grid({ defaultExpandedKeys: ['a1', 'a'] });
  await settle(again);
  expect(exp(again)).toEqual(['a', 'a1']);
});
test('TREE-A13-F01 unknown default keys are ignored with one warning; sort and focus defaults apply', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const el = await grid({
    defaultExpandedKeys: ['nope', 'b'],
    defaultSortModel: [{ colId: 'name', sort: 'desc' }],
    defaultFocusedKey: 'c',
  });
  await settle(el);
  expect(exp(el)).toEqual(['b']);
  expect(el.getRows().map((r: any) => r.key)[0]).toBe('c');
  expect(warn.mock.calls.flat().join(' ')).toMatch(/nope/);
  warn.mockRestore();
});
test('TREE-A13-F01 onExpandedChange and onSelectionChange report the full next set after user actions', async () => {
  const exps: any[] = [];
  const sels: any[] = [];
  const el = await grid({
    defaultExpandedKeys: ['a'],
    selectionMode: 'multiple',
    getRowKey: (r: any) => r.id,
    onExpandedChange: (d: unknown) => exps.push(d),
    onSelectionChange: (d: unknown) => sels.push(d),
  });
  await settle(el);
  exps.length = 0;
  await treeClickToggle(el, 'b');
  expect(exps.at(-1)).toMatchObject({
    nextKeys: expect.arrayContaining(['a', 'b']),
    key: 'b',
    expanded: true,
    source: 'user',
  });
  el.selectRows(['c']);
  await settle(el);
  expect(sels.at(-1).nextKeys).toEqual(['c']);
});

// ------------------------------------------------------------------ A13-F02
test('TREE-A13-F02 controlled expansion mirrors the prop; handlers get next keys and source', async () => {
  const seen: any[] = [];
  const el = await grid({
    expandedKeys: ['a'],
    onExpandedChange: (d: unknown) => seen.push(d),
  });
  await settle(el);
  expect(exp(el)).toEqual(['a']);
  await treeClickToggle(el, 'b');
  await settle(el);
  expect(seen).toEqual([
    { nextKeys: ['a', 'b'], key: 'b', expanded: true, source: 'user' },
  ]);
  expect(exp(el)).toEqual(['a']);
  el.expandedKeys = ['a', 'b'];
  await settle(el);
  expect(exp(el)).toEqual(['a', 'b']);
  expect(seen).toHaveLength(1);
  el.expandedKeys = [];
  await settle(el);
  expect(exp(el)).toEqual([]);
});
test('TREE-A13-F02 selection is controlled independently', async () => {
  const seen: any[] = [];
  const el = await grid({
    selectionMode: 'multiple',
    selectedKeys: ['c'],
    onSelectionChange: (d: unknown) => seen.push(d),
  });
  await settle(el);
  expect(el.getSelectedKeys()).toEqual(['c']);
  el.toggleRowSelection('a');
  await settle(el);
  expect(el.getSelectedKeys()).toEqual(['c']);
  expect(seen.at(-1).nextKeys.sort()).toEqual(['a', 'c']);
  await treeClickToggle(el, 'a');
  await settle(el);
  expect(exp(el)).toContain('a');
  el.selectedKeys = ['a', 'c'];
  await settle(el);
  expect(el.getSelectedKeys().sort()).toEqual(['a', 'c']);
});
test('TREE-A13-F02 switching controlled to uncontrolled warns exactly once', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const el = await grid({ expandedKeys: ['a'] });
  await settle(el);
  el.expandedKeys = undefined;
  await settle(el);
  el.expandedKeys = ['a'];
  await settle(el);
  el.expandedKeys = undefined;
  await settle(el);
  const hits = warn.mock.calls.filter((c) =>
    /controlled and uncontrolled/.test(c.join(' ')),
  );
  expect(hits).toHaveLength(1);
  warn.mockRestore();
});

// ------------------------------------------------------------------ A13-F03
test('TREE-A13-F03 the api is ready synchronously in onReady and through apiRef', async () => {
  const ref: any = { current: null };
  let inReady: any;
  const el = await grid({ apiRef: ref, onReady: (a: any) => (inReady = a) });
  await settle(el);
  expect(inReady).toBeDefined();
  expect(ref.current).toBe(inReady);
  expect(el.api).toBe(inReady);
  expect(inReady.expandNode('a')).toBe(true);
  expect(inReady.isExpanded('a')).toBe(true);
  inReady.toggleNode('a');
  expect(inReady.isExpanded('a')).toBe(false);
  inReady.expandAll();
  await settle(el);
  expect(exp(el)).toEqual(['a', 'a1', 'b']);
  inReady.collapseAll();
  expect(exp(el)).toEqual([]);
});
test('TREE-A13-F03 expandToLevel expands exactly depth < n; expandPath validates without throwing', async () => {
  const el = await grid();
  await settle(el);
  el.api.expandToLevel(1);
  expect(exp(el)).toEqual(['a', 'b']);
  el.api.expandToLevel(2);
  expect(exp(el)).toEqual(['a', 'a1', 'b']);
  el.api.expandToLevel(0);
  expect(exp(el)).toEqual([]);
  expect(el.api.expandPath(['a', 'a1', 'a1x'])).toBe(true);
  expect(exp(el)).toEqual(['a', 'a1']);
  expect(el.api.expandPath(['a', 'nope'])).toBe(false);
  expect(el.api.expandPath(['b', 'a1'])).toBe(false);
});
test('TREE-A13-F03 in controlled mode api calls only emit; after destroy they warn and do nothing', async () => {
  const seen: any[] = [];
  const el = await grid({
    expandedKeys: ['a'],
    onExpandedChange: (d: unknown) => seen.push(d),
  });
  await settle(el);
  el.api.expandNode('b');
  el.api.expandAll();
  el.api.collapseAll();
  await settle(el);
  expect(exp(el)).toEqual(['a']);
  expect(seen.map((d) => d.source)).toEqual(['api', 'api', 'api']);
  expect(seen[0]).toMatchObject({
    nextKeys: ['a', 'b'],
    key: 'b',
    expanded: true,
  });
  expect(seen[1].nextKeys.sort()).toEqual(['a', 'a1', 'b']);
  expect(seen[2].nextKeys).toEqual([]);
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const free = await grid();
  const api = free.api;
  free.remove();
  expect(api.expandNode('a')).toBe(false);
  expect(warn.mock.calls.flat().join(' ')).toMatch(
    /after the grid was destroyed/,
  );
  warn.mockRestore();
});

// ------------------------------------------------------------------ A13-F04
test('TREE-A13-F04 select, deselect and getSelectedNodes in tree order', async () => {
  const el = await grid({ selectionMode: 'multiple', defaultExpandDepth: 9 });
  await settle(el);
  el.api.selectNodes(['c', 'a2', 'a']);
  expect(el.api.getSelectedNodes().map((n: any) => n.key)).toEqual([
    'a',
    'a2',
    'c',
  ]);
  expect(el.api.getSelectedKeys()).toEqual(['a', 'a2', 'c']);
  expect(el.api.getSelectedNodes()[0]).toMatchObject({
    level: 0,
    isLeaf: false,
    parentKey: undefined,
  });
  expect(Object.isFrozen(el.api.getSelectedNodes()[0])).toBe(true);
  el.api.deselectNode('a2');
  expect(el.api.isSelected('a2')).toBe(false);
  expect(el.api.selectNode('ghost')).toBe(false);
  el.api.deselectAll();
  expect(el.api.getSelectedKeys()).toEqual([]);
  expect(el.api.selectRange('a1', 'b')).toBe(true);
  expect(el.api.getSelectedKeys()).toEqual(['a1', 'a1x', 'a2', 'b']);
});
test('TREE-A13-F04 batch selection emits one change; single mode keeps the last key and warns', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const el = await grid({ selectionMode: 'multiple', defaultExpandDepth: 9 });
  const n = vi.fn();
  el.addEventListener('war-selection-changed', n);
  el.api.selectNodes(['a', 'b', 'c']);
  expect(n).toHaveBeenCalledTimes(1);
  const one = await grid({ selectionMode: 'single' });
  one.api.selectNodes(['a', 'b']);
  expect(one.api.getSelectedKeys()).toEqual(['b']);
  expect(warn.mock.calls.flat().join(' ')).toMatch(/single selection mode/);
  warn.mockRestore();
});
test('TREE-A13-F04 cascade reports indeterminate parents; selectAll can use the filtered scope', async () => {
  const el = await grid({
    selectionMode: 'multiple',
    selectionCascade: true,
    defaultExpandDepth: 9,
  });
  await settle(el);
  el.api.selectNode('a2');
  expect(el.api.isSelected('a')).toBeNull();
  expect(el.api.isSelected('a2')).toBe(true);
  const f = await grid({ selectionMode: 'multiple', defaultExpandDepth: 9 });
  f.setFilterModel({
    version: 1,
    columns: { name: { type: 'text', operator: 'contains', value: 'Beta' } },
  });
  await settle(f);
  f.api.selectAll({ scope: 'filtered' });
  expect(f.api.getSelectedKeys()).not.toContain('c');
  expect(f.api.getSelectedKeys()).toContain('b');
});

// ------------------------------------------------------------------ A13-F05
test('TREE-A13-F05 lookup returns null for unknown keys and read-only views', async () => {
  const el = await grid({ defaultExpandDepth: 0 });
  await settle(el);
  expect(el.api.getNode('ghost')).toBeNull();
  expect(el.api.getParentNode('ghost')).toBeNull();
  expect(el.api.getChildNodes('ghost')).toEqual([]);
  expect(el.api.getAncestors('ghost')).toEqual([]);
  const n = el.api.getNode('a1x')!;
  expect(n).toMatchObject({
    key: 'a1x',
    level: 2,
    isLeaf: true,
    parentKey: 'a1',
    visibleIndex: -1,
  });
  expect(() => {
    (n as any).key = 'x';
  }).toThrow(TypeError);
  expect(el.api.getParentNode('a1x')!.key).toBe('a1');
  expect(el.api.getChildNodes('a').map((c: any) => c.key)).toEqual([
    'a1',
    'a2',
  ]);
  expect(el.api.getAncestors('a1x').map((c: any) => c.key)).toEqual([
    'a',
    'a1',
  ]);
});
test('TREE-A13-F05 traversal is pre-order; visible traversal follows collapse, filter and sort', async () => {
  const el = await grid({ defaultExpandDepth: 0 });
  await settle(el);
  const all: string[] = [];
  el.api.forEachNode((n: any) => all.push(n.key));
  expect(all).toEqual(['a', 'a1', 'a1x', 'a2', 'b', 'b1', 'c']);
  expect(
    el.api.findNodes((n: any) => n.level === 1).map((n: any) => n.key),
  ).toEqual(['a1', 'a2', 'b1']);
  const vis: string[] = [];
  el.api.forEachVisibleNode((n: any) => vis.push(n.key));
  expect(vis).toEqual(['a', 'b', 'c']);
  el.api.expandNode('a');
  el.setSortModel([{ colId: 'name', sort: 'desc' }]);
  await settle(el);
  const v2: any[] = [];
  el.api.forEachVisibleNode((n: any, i: number) =>
    v2.push([n.key, i, n.visibleIndex]),
  );
  expect(v2.map((x) => x[0])).toEqual(['c', 'b', 'a', 'a2', 'a1']);
  expect(v2.every(([, i, vi]) => i === vi)).toBe(true);
  expect(el.api.getNode('b1')!.visibleIndex).toBe(-1);
});

// ------------------------------------------------------------------ A13-F06
const longTree = () =>
  Array.from({ length: 300 }, (_, i) => ({
    id: `r${i}`,
    name: `Row ${i}`,
    code: String(i),
  }));
test('TREE-A13-F06 scrollToNode resolves after the row renders; auto does not move a visible row', async () => {
  const el = await grid({ viewportRows: 20, rowHeight: 30 }, longTree());
  await settle(el);
  const pos: any[] = [];
  el.onScrollChange = (p: unknown) => pos.push(p);
  expect(await el.api.scrollToNode('r150', { align: 'start' })).toBe(true);
  expect(rowEl(el, 'r150')).toBeTruthy();
  const top = el.api.getScrollPosition().top;
  expect(top).toBeGreaterThan(0);
  expect(await el.api.scrollToNode('r150', { align: 'auto' })).toBe(true);
  expect(el.api.getScrollPosition().top).toBe(top);
  expect(await el.api.scrollToNode('ghost')).toBe(false);
  expect(await el.api.scrollToIndex(5)).toBe(true);
  expect(el.api.getScrollPosition().top).toBeLessThan(top);
});
test('TREE-A13-F06 a newer scroll cancels a pending one; reduced motion disables smooth', async () => {
  const el = await grid({ viewportRows: 20, rowHeight: 30 }, longTree());
  await settle(el);
  const first = el.api.scrollToNode('r200', { align: 'start' });
  const second = el.api.scrollToNode('r10', { align: 'start' });
  expect(await first).toBe(false);
  expect(await second).toBe(true);
  el.motion = 'reduce';
  await settle(el);
  expect((el.api as any).behavior('smooth')).toBe('instant');
  el.motion = 'full';
  el.scrollBehavior = 'smooth';
  await settle(el);
  expect((el.api as any).behavior('smooth')).toBe('smooth');
});
test('TREE-A13-F06 focusNode sets the roving tabindex; scrollToColumn moves horizontally', async () => {
  const el = await grid(
    {
      columns: [
        { field: 'name', width: 300 },
        { field: 'code', width: 300 },
      ],
    },
    org(),
  );
  await settle(el);
  expect(await el.api.focusNode('b')).toBe(true);
  await settle(el);
  expect(el.api.getFocusedNode()!.key).toBe('b');
  expect(rowEl(el, 'b').getAttribute('tabindex')).toBe('0');
  expect(rowEl(el, 'a').getAttribute('tabindex')).toBe('-1');
  expect(el.api.scrollToColumn('code')).toBe(true);
  expect(el.api.scrollToColumn('nope')).toBe(false);
});

// ------------------------------------------------------------------ A13-F07
const editable = [
  { field: 'name', editable: true },
  { field: 'code', editable: false },
];
test('TREE-A13-F07 startEdit refuses non-editable cells; events carry key, column, values and source', async () => {
  const log: any[] = [];
  const el = await grid({
    columns: editable,
    editMode: 'cell',
    defaultExpandDepth: 9,
    onEditStart: (d: any) => log.push(['start', d]),
    onEditCommit: (d: any) => log.push(['commit', d]),
    onEditCancel: (d: any) => log.push(['cancel', d]),
  });
  await settle(el);
  expect(el.api.startEdit('a', 'code')).toBe(false);
  expect(el.api.startEdit('a', 'name')).toBe(true);
  expect(el.api.isEditing('a', 'name')).toBe(true);
  expect(el.api.getEditingCell()).toEqual({ key: 'a', columnId: 'name' });
  el.edit.drafts.set('a|name', 'Alpha 2');
  void [].length;
  expect(log[0][0]).toBe('start');
  expect(log[0][1]).toMatchObject({
    key: 'a',
    oldValue: 'Alpha',
    source: 'api',
  });
  expect(el.api.cancelEdit()).toBe(true);
  expect(log.at(-1)[0]).toBe('cancel');
  expect(el.api.isEditing()).toBe(false);
});
test('TREE-A13-F07 switching cells commits by default or cancels when configured', async () => {
  const el = await grid({
    columns: editable,
    editMode: 'cell',
    defaultExpandDepth: 9,
  });
  await settle(el);
  const commit = vi.fn();
  const cancel = vi.fn();
  el.addEventListener('war-edit-commit', commit);
  el.addEventListener('war-edit-cancel', cancel);
  el.api.startEdit('a', 'name');
  el.api.startEdit('b', 'name');
  await settle(el);
  expect(commit).toHaveBeenCalledTimes(1);
  expect(el.api.getEditingCell()!.key).toBe('b');
  el.editSwitchBehavior = 'cancel';
  el.api.startEdit('c', 'name');
  await settle(el);
  expect(cancel).toHaveBeenCalledTimes(1);
  expect(el.api.getEditingCell()!.key).toBe('c');
});
test('TREE-A13-F07 stopEdit resolves false when validation keeps the editor open', async () => {
  const el = await grid({
    columns: [
      {
        field: 'name',
        editable: true,
        validators: [{ validate: () => 'always wrong' }],
      },
    ],
    editMode: 'cell',
  });
  await settle(el);
  el.api.startEdit('a', 'name');
  el.edit.drafts.set('a|name', 'changed');
  expect(await el.api.stopEdit()).toBe(false);
  expect(el.api.isEditing()).toBe(true);
  el.api.cancelEdit();
  const ok = await grid({ columns: editable, editMode: 'cell' });
  await settle(ok);
  ok.api.startEdit('a', 'name');
  expect(await ok.api.stopEdit()).toBe(true);
});

// ------------------------------------------------------------------ A13-F08
import { html } from 'lit';
test('TREE-A13-F08 refreshCells re-renders only the given cells', async () => {
  const counts: Record<string, number> = {};
  const el = await grid({
    defaultExpandDepth: 9,
    columns: [
      {
        field: 'name',
        cellTemplate: (c: any) => {
          counts[`${c.row.id}|name`] = (counts[`${c.row.id}|name`] ?? 0) + 1;
          return html`${c.row.name}`;
        },
      },
      {
        field: 'code',
        cellTemplate: (c: any) => {
          counts[`${c.row.id}|code`] = (counts[`${c.row.id}|code`] ?? 0) + 1;
          return html`${c.row.code}`;
        },
      },
    ],
  });
  await settle(el);
  const before = { ...counts };
  el.api.refreshCells({ keys: ['a'], columns: ['code'] });
  await settle(el);
  expect(counts['a|code']).toBe(before['a|code']! + 1);
  expect(counts['a|name']).toBe(before['a|name']);
  expect(counts['b|code']).toBe(before['b|code']);
  el.api.refreshRows(['b']);
  await settle(el);
  expect(counts['b|name']).toBe(before['b|name']! + 1);
  el.api.redraw();
  await settle(el);
  expect(counts['c|code']).toBe(before['c|code']! + 1);
});
test('TREE-A13-F08 applyTransaction emits one summary; setRowData can preserve state', async () => {
  const seen: any[] = [];
  const el = await grid({
    selectionMode: 'multiple',
    defaultExpandDepth: 0,
    onRowDataUpdated: (d: unknown) => seen.push(d),
  });
  await settle(el);
  const r = el.api.applyTransaction({
    add: [{ id: 'd', name: 'Delta' }],
    update: [{ id: 'c', name: 'Gamma 2' }],
    remove: [{ id: 'b' }],
  });
  expect(r).toEqual({
    added: 1,
    updated: 1,
    removed: 2,
    moved: 0,
    source: 'transaction',
  });
  expect(seen).toHaveLength(1);
  el.api.expandNode('a');
  el.api.selectNode('c');
  await el.api.setRowData(
    org().filter((n) => n.id !== 'b'),
    { preserveState: true },
  );
  expect(exp(el)).toEqual(['a']);
  expect(el.getSelectedKeys()).toEqual(['c']);
  expect(seen.at(-1).source).toBe('setRowData');
  await el.api.setRowData(org(), { preserveState: false });
  expect(el.api.getNode('b')).not.toBeNull();
});
test('TREE-A13-F08 reloadChildren rejects on a load error and shows the error row; reapplyModels works', async () => {
  let fail = true;
  const el = await grid(
    {
      hasChildrenField: 'lazy',
      loadChildren: async () => {
        if (fail) throw new Error('nope');
        return [{ id: 'k', name: 'Kid' }];
      },
    },
    [{ id: 'p', name: 'Parent', lazy: true }],
  );
  await settle(el);
  el.api.expandNode('p');
  await treeDelay(10);
  await settle(el);
  await expect(el.api.reloadChildren('p')).rejects.toBeTruthy();
  expect(
    el.shadowRoot!.querySelector(
      '[data-kind=error], .error, .row[data-kind="error"]',
    ),
  ).not.toBeNull();
  fail = false;
  await el.api.reloadChildren('p');
  await settle(el);
  expect(el.api.getNode('k')).not.toBeNull();
  el.api.reapplyModels();
  await settle(el);
});

// ------------------------------------------------------------------ A13-F09
test('TREE-A13-F09 on returns an unsubscribe; once fires once; listeners added during dispatch miss the current event', async () => {
  const el = await grid({ defaultExpandDepth: 0 });
  await settle(el);
  const a = vi.fn();
  const off = el.api.on('row-expand', a);
  const once = vi.fn();
  el.api.once('row-expand', once);
  const late = vi.fn();
  el.api.on('row-expand', () => el.api.on('row-expand', late));
  el.api.expandNode('a');
  expect(a).toHaveBeenCalledTimes(1);
  expect(once).toHaveBeenCalledTimes(1);
  expect(late).not.toHaveBeenCalled();
  el.api.expandNode('b');
  expect(once).toHaveBeenCalledTimes(1);
  expect(late).toHaveBeenCalledTimes(1);
  off();
  el.api.expandNode('c');
  el.api.collapseNode('a');
  expect(a).toHaveBeenCalledTimes(2);
  const fn = vi.fn();
  el.api.addEventListener('row-collapse', fn);
  el.api.collapseNode('b');
  el.api.removeEventListener('row-collapse', fn);
  el.api.expandNode('b');
  el.api.collapseNode('b');
  expect(fn).toHaveBeenCalledTimes(1);
});
test('TREE-A13-F09 a throwing listener does not block the others and reaches console.error', async () => {
  const err = vi.spyOn(console, 'error').mockImplementation(() => {});
  const el = await grid({ defaultExpandDepth: 0 });
  const second = vi.fn();
  el.api.on('row-expand', () => {
    throw new Error('bad listener');
  });
  el.api.on('row-expand', second);
  el.api.expandNode('a');
  expect(second).toHaveBeenCalledOnce();
  expect(err.mock.calls.flat().join(' ')).toMatch(/bad listener/);
  err.mockRestore();
});
test('TREE-A13-F09 events carry source and timestamp; the order is before, action, after; onAnyEvent sees all', async () => {
  const any: string[] = [];
  const el = await grid({
    defaultExpandDepth: 0,
    onAnyEvent: (e: any) => any.push(e.type),
  });
  await settle(el);
  any.length = 0;
  let ev: any;
  el.api.on('row-expand', (e) => (ev = e));
  el.api.expandNode('a');
  expect(ev.source).toBe('api');
  expect(typeof ev.timestamp).toBe('number');
  const at = (n: string) => any.indexOf(n);
  expect(at('before-row-expand')).toBe(0);
  expect(at('row-expand')).toBeGreaterThan(at('before-row-expand'));
  expect(at('expansion-state-change')).toBeGreaterThan(at('row-expand'));
  any.length = 0;
  await treeClickToggle(el, 'b');
  expect(any.indexOf('before-row-expand')).toBeLessThan(
    any.indexOf('row-expand'),
  );
  expect(el.api.getEventLog().length).toBeGreaterThan(3);
});
test('TREE-A13-F09 the catalogue documents every event with payload, source, timing and cancellability', async () => {
  const { TREE_EVENT_CATALOGUE } = await import('./tree-api.js');
  const names = new Set<string>();
  for (const d of TREE_EVENT_CATALOGUE) {
    expect(d.payload).toMatch(/^\{.*\}$/);
    expect(['before', 'after', 'during']).toContain(d.timing);
    expect(names.has(d.name)).toBe(false);
    names.add(d.name);
    if (d.timing === 'before') expect(d.cancellable).toBe(true);
  }
  expect(TREE_EVENT_CATALOGUE.length).toBeGreaterThanOrEqual(30);
  const el = await grid();
  expect(el.api.getEventCatalogue()).toBe(TREE_EVENT_CATALOGUE);
});

// ------------------------------------------------------------------ A13-F10
test('TREE-A13-F10 preventDefault stops expand, collapse and sort and no after-event fires', async () => {
  const after = vi.fn();
  const el = await grid({
    defaultExpandDepth: 0,
    onBeforeExpand: (e: any) => e.preventDefault(),
    onBeforeSortChange: (e: any) => e.preventDefault(),
  });
  el.addEventListener('war-row-expand', after);
  el.addEventListener('war-sort-changed', after);
  el.api.expandNode('a');
  await treeClickToggle(el, 'a');
  expect(exp(el)).toEqual([]);
  el.setSortModel([{ colId: 'name', sort: 'desc' }]);
  expect(el.getSortModel()).toEqual([]);
  expect(after).not.toHaveBeenCalled();
  el.onBeforeExpand = undefined;
  el.api.expandNode('a');
  expect(exp(el)).toEqual(['a']);
  el.onBeforeCollapse = (e: any) => e.preventDefault();
  el.api.collapseNode('a');
  expect(exp(el)).toEqual(['a']);
});
test('TREE-A13-F10 waitUntil defers the action; a rejection or false cancels; silent skips guards', async () => {
  let release!: (v: boolean) => void;
  const el = await grid({
    defaultExpandDepth: 0,
    onBeforeExpand: (e: any) =>
      e.waitUntil(new Promise<boolean>((r) => (release = r))),
  });
  el.api.expandNode('a');
  expect(exp(el)).toEqual([]);
  release(true);
  await treeDelay(5);
  expect(exp(el)).toEqual(['a']);
  el.onBeforeExpand = (e: any) => e.waitUntil(Promise.resolve(false));
  el.api.expandNode('b');
  await treeDelay(5);
  expect(exp(el)).toEqual(['a']);
  el.onBeforeExpand = (e: any) => e.waitUntil(Promise.reject(new Error('no')));
  el.api.expandNode('b');
  await treeDelay(5);
  expect(exp(el)).toEqual(['a']);
  el.onBeforeExpand = (e: any) => e.preventDefault();
  el.api.expandNode('b', { silent: true });
  expect(exp(el)).toEqual(['a', 'b']);
});
test('TREE-A13-F10 selection and edit-start are guarded; a hung guard times out; same-node guards run in order', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const el = await grid({
    selectionMode: 'multiple',
    columns: [{ field: 'name', editable: true }],
    editMode: 'cell',
    onBeforeSelect: (e: any) => e.preventDefault(),
    onBeforeEditStart: (e: any) => e.preventDefault(),
  });
  el.api.selectNode('a');
  expect(el.getSelectedKeys()).toEqual([]);
  expect(el.api.startEdit('a', 'name')).toBe(false);
  const hung = await grid({
    defaultExpandDepth: 0,
    guardTimeoutMs: 20,
    onBeforeExpand: (e: any) => e.waitUntil(new Promise(() => {})),
  });
  hung.api.expandNode('a');
  await treeDelay(60);
  expect(exp(hung)).toEqual([]);
  expect(warn.mock.calls.flat().join(' ')).toMatch(/timed out/);
  const order: string[] = [];
  let n = 0;
  const seq = await grid({
    defaultExpandDepth: 0,
    onBeforeExpand: (e: any) => {
      const id = ++n;
      order.push(`start${id}`);
      e.waitUntil(
        treeDelay(id === 1 ? 20 : 1).then(() => {
          order.push(`end${id}`);
        }),
      );
    },
  });
  seq.api.expandNode('a');
  seq.api.toggleNode('a');
  seq.api.toggleNode('a');
  await treeDelay(80);
  expect(order.slice(0, 2)).toEqual(['start1', 'end1']);
  warn.mockRestore();
});

// ------------------------------------------------------------------ A13-F11
const menuEl = (el: any) =>
  el.renderRoot.querySelector('.ctx-menu') as HTMLElement | null;
const rightClick = async (el: any, key: string) => {
  const c = rowEl(el, key).querySelector('.cell') as HTMLElement;
  const ev = new MouseEvent('contextmenu', {
    bubbles: true,
    composed: true,
    cancelable: true,
    clientX: 5,
    clientY: 6,
  });
  c.dispatchEvent(ev);
  await treeDelay(5);
  await el.updateComplete;
  return ev;
};
const ids = (el: any) =>
  [...menuEl(el)!.querySelectorAll('[role=menuitem]')].map(
    (n) => (n as HTMLElement).dataset['id'],
  );

test('TREE-A13-F11 right-click opens a node-aware menu with built-in ids and prevents the browser menu', async () => {
  const seen: any[] = [];
  const el = await grid({
    contextMenu: { items: ['expandSubtree', 'separator', 'copy'] },
    getContextMenuItems: (c: any) => {
      seen.push(c);
      return c.key === 'a'
        ? ['expandSubtree', { id: 'new', label: 'New file' }]
        : ['copy'];
    },
  });
  const ev = await rightClick(el, 'a');
  expect(ev.defaultPrevented).toBe(true);
  expect(menuEl(el)!.getAttribute('role')).toBe('menu');
  expect(ids(el)).toEqual(['expandSubtree', 'new']);
  expect(seen[0].key).toBe('a');
  expect(seen[0].columnId).toBeTruthy();
  el.api.hideContextMenu();
  await el.updateComplete;
  await rightClick(el, 'b');
  expect(ids(el)).toEqual(['copy']);
  el.suppressBrowserContextMenu = false;
  await el.updateComplete;
  const open = vi.fn();
  el.onContextMenuOpen = open;
  el.api.hideContextMenu();
  await el.api.showContextMenu('a');
  await el.updateComplete;
  expect(open).toHaveBeenCalled();
});
test('TREE-A13-F11 keyboard opens the menu, arrows move, Enter runs the action, Escape returns focus', async () => {
  const action = vi.fn();
  const el = await grid({
    contextMenu: true,
    getContextMenuItems: () => [
      { id: 'one', label: 'One', action },
      { id: 'off', label: 'Off', disabled: true },
      {
        id: 'two',
        label: 'Two',
        subMenu: [{ id: 'deep', label: 'Deep', action }],
      },
    ],
  });
  el.api.focusNode('a');
  await treeDelay(40);
  const cell = rowEl(el, 'a').querySelector('.cell') as HTMLElement;
  cell.focus();
  cell.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'F10',
      shiftKey: true,
      bubbles: true,
      composed: true,
      cancelable: true,
    }),
  );
  await treeDelay(5);
  await el.updateComplete;
  const menu = menuEl(el)!;
  expect(menu).toBeTruthy();
  const items = [...menu.querySelectorAll('[role=menuitem]')];
  expect(items[1]!.getAttribute('aria-disabled')).toBe('true');
  const key = (k: string) => {
    ((el.renderRoot as ShadowRoot).activeElement ?? menu).dispatchEvent(
      new KeyboardEvent('keydown', {
        key: k,
        bubbles: true,
        composed: true,
        cancelable: true,
      }),
    );
    return el.updateComplete;
  };
  await key('ArrowDown');
  expect(
    ((el.renderRoot as ShadowRoot).activeElement as HTMLElement).dataset['id'],
  ).toBe('two');
  await key('ArrowRight');
  expect(menu.querySelector('.ctx-sub')).toBeTruthy();
  await key('Enter');
  expect(action).toHaveBeenCalledTimes(1);
  expect(action.mock.calls[0]![0].key).toBe('a');
  expect(menuEl(el)).toBeNull();
  await el.api.showContextMenu('a');
  await el.updateComplete;
  await key('Escape');
  expect(menuEl(el)).toBeNull();
});
test('TREE-A13-F11 multi-selection scope, async loader, failure, removed row and long-press', async () => {
  const action = vi.fn();
  let resolve!: (v: any) => void;
  const el = await grid({
    selectionMode: 'multiple',
    contextMenu: true,
    getContextMenuItems: () => new Promise((r) => (resolve = r)),
  });
  el.api.selectNodes(['a', 'b']);
  await el.updateComplete;
  await rightClick(el, 'a');
  expect(menuEl(el)!.getAttribute('aria-busy')).toBe('true');
  resolve([{ id: 'x', label: 'X', action }]);
  await treeDelay(5);
  await el.updateComplete;
  (menuEl(el)!.querySelector('[data-id=x]') as HTMLElement).click();
  await treeDelay(5);
  expect(action.mock.calls[0]![0].nodes).toEqual(['a', 'b']);
  el.getContextMenuItems = () => {
    throw new Error('boom');
  };
  await rightClick(el, 'a');
  expect(menuEl(el)!.textContent).toContain('boom');
  el.getContextMenuItems = () => [{ id: 'y', label: 'Y' }];
  await rightClick(el, 'b');
  el.data = [];
  await el.updateComplete;
  await treeDelay(5);
  expect(menuEl(el)).toBeNull();
  const el2 = await grid({
    contextMenu: { longPressMs: 10 },
    getContextMenuItems: () => [{ id: 'z' }],
  });
  const c = rowEl(el2, 'a').querySelector('.cell') as HTMLElement;
  const pd = new Event('pointerdown', { bubbles: true, composed: true });
  Object.assign(pd, { pointerType: 'touch', clientX: 1, clientY: 1 });
  c.dispatchEvent(pd);
  await treeDelay(40);
  await el2.updateComplete;
  expect(menuEl(el2)).toBeTruthy();
});

// ------------------------------------------------------------------ A13-F12
const bar = (el: any) =>
  el.renderRoot.querySelector('.toolbar') as HTMLElement | null;
const tbItem = (el: any, id: string) =>
  el.renderRoot.querySelector(`[data-tb-item="${id}"]`) as HTMLElement | null;

test('TREE-A13-F12 built-in items call the matching API and reflect live state', async () => {
  const el = await grid({ toolbar: true, defaultExpandDepth: 0 });
  expect(bar(el)!.getAttribute('role')).toBe('toolbar');
  expect(bar(el)!.getAttribute('aria-label')).toBeTruthy();
  expect(tbItem(el, 'collapseAll')!.getAttribute('aria-disabled')).toBe('true');
  tbItem(el, 'expandAll')!.click();
  await treeDelay(5);
  await el.updateComplete;
  expect(exp(el).length).toBeGreaterThan(1);
  expect(tbItem(el, 'expandAll')!.getAttribute('aria-disabled')).toBe('true');
  expect(tbItem(el, 'collapseAll')!.getAttribute('aria-disabled')).toBeNull();
  const search = tbItem(el, 'quickFilter') as HTMLInputElement;
  search.value = 'Beta';
  search.dispatchEvent(new Event('input'));
  await el.updateComplete;
  expect(el.quickSearch).toBe('Beta');
  const dens = tbItem(el, 'density')!;
  expect(dens.getAttribute('aria-pressed')).toBe('false');
  dens.click();
  await treeDelay(5);
  await el.updateComplete;
  expect(el.density).toBeTruthy();
});
test('TREE-A13-F12 zero items render nothing; position bottom; custom render and full replacement receive the api', async () => {
  const empty = await grid({ toolbar: { items: [] } });
  expect(bar(empty)).toBeNull();
  const seen: unknown[] = [];
  const el = await grid({
    toolbar: {
      position: 'bottom',
      items: [
        'expandAll',
        {
          id: 'mine',
          render: (api: any) => {
            seen.push(api);
            return 'New folder';
          },
        },
      ],
    },
  });
  expect(tbItem(el, 'mine')!.textContent).toContain('New folder');
  expect(seen[0]).toBe(el.api);
  const rootKids = [...el.renderRoot.children];
  expect(rootKids.indexOf(bar(el)!)).toBeGreaterThan(
    rootKids.indexOf(el.renderRoot.querySelector('.scroller')!),
  );
  const custom = await grid({
    toolbar: true,
    toolbarRender: (api: any) => {
      seen.push(api);
      return document.createElement('b');
    },
  });
  expect(bar(custom)!.querySelector('b')).toBeTruthy();
  expect(bar(custom)!.querySelector('[data-tb-item]')).toBeNull();
});
test('TREE-A13-F12 overflow keeps order, offers a More menu and supports arrow keys; missing command hides the item', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const el = await grid({
    toolbar: {
      overflow: { maxVisible: 2 },
      items: [
        'expandAll',
        'collapseAll',
        'density',
        { id: 'ghost', label: 'G', command: 'missing' },
        'export',
      ],
    },
  });
  await el.updateComplete;
  const shown = [...bar(el)!.querySelectorAll(':scope > [data-tb-item]')].map(
    (n) => (n as HTMLElement).dataset['tbItem'],
  );
  expect(shown).toEqual(['expandAll', 'collapseAll']);
  const more = bar(el)!.querySelector('.tb-more') as HTMLElement;
  expect(more.getAttribute('aria-haspopup')).toBe('menu');
  more.click();
  await el.updateComplete;
  const inMenu = [...bar(el)!.querySelectorAll('.tb-menu [data-tb-item]')].map(
    (n) => (n as HTMLElement).dataset['tbItem'],
  );
  expect(inMenu).toEqual(['density', 'export']);
  expect(tbItem(el, 'ghost')).toBeNull();
  expect(warn.mock.calls.flat().join(' ')).toMatch(/missing/);
  const first = tbItem(el, 'expandAll')!;
  first.focus();
  first.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'ArrowRight',
      bubbles: true,
      cancelable: true,
    }),
  );
  expect((el.renderRoot as ShadowRoot).activeElement).toBe(
    tbItem(el, 'collapseAll'),
  );
  warn.mockRestore();
});

// ------------------------------------------------------------------ A13-F13
const cmBtn = (el: any, col: string) =>
  el.renderRoot.querySelector(`[data-col-menu="${col}"]`) as HTMLElement | null;
const cmItem = (el: any, id: string) =>
  menuEl(el)!.querySelector(`[data-id="${id}"]`) as HTMLElement | null;

test('TREE-A13-F13 header button opens a menu whose actions pin, sort, hide and reset through the API', async () => {
  const el = await grid({
    columnMenu: {},
    columns: [{ field: 'name' }, { field: 'code' }, { field: 'extra' }],
  });
  const btn = cmBtn(el, 'code')!;
  expect(btn.getAttribute('aria-haspopup')).toBe('menu');
  expect(btn.getAttribute('aria-label')).toBe(
    'code column options'.replace('code', 'code'),
  );
  btn.click();
  await treeDelay(5);
  await el.updateComplete;
  expect(menuEl(el)!.getAttribute('role')).toBe('menu');
  cmItem(el, 'pinLeft')!.click();
  await treeDelay(5);
  await el.updateComplete;
  expect(
    (el.getColumnState() as any).columns.find((c: any) => c.id === 'code')
      .pinned,
  ).toBe('left');
  cmBtn(el, 'code')!.click();
  await treeDelay(5);
  await el.updateComplete;
  cmItem(el, 'sortDesc')!.click();
  await treeDelay(5);
  expect(el.getSortModel()[0]).toMatchObject({ colId: 'code', sort: 'desc' });
  await el.api.showColumnMenu('extra');
  await el.updateComplete;
  cmItem(el, 'hide')!.click();
  await treeDelay(5);
  expect(el.fieldsInOrder()).not.toContain('extra');
  await el.api.showColumnMenu('code');
  await el.updateComplete;
  cmItem(el, 'reset')!.click();
  await treeDelay(5);
  expect(el.fieldsInOrder()).toContain('extra');
});
test('TREE-A13-F13 tree column and last column cannot be hidden; suppressColumnMenu; Alt+ArrowDown; chooser; removed column', async () => {
  const el = await grid({
    columnMenu: {},
    columns: [
      { field: 'name' },
      { field: 'code', suppressColumnMenu: true },
      { field: 'extra' },
    ],
  });
  expect(cmBtn(el, 'code')).toBeNull();
  await el.api.showColumnMenu('name');
  await el.updateComplete;
  expect(cmItem(el, 'hide')!.getAttribute('aria-disabled')).toBe('true');
  el.api.hideColumnMenu();
  await el.updateComplete;
  expect(menuEl(el)).toBeNull();
  const h = el.renderRoot.querySelector(
    '.hcell[data-col="extra"]',
  ) as HTMLElement;
  h.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'ArrowDown',
      altKey: true,
      bubbles: true,
      cancelable: true,
    }),
  );
  await treeDelay(5);
  await el.updateComplete;
  expect(menuEl(el)).toBeTruthy();
  const keys = ['name', 'code', 'extra'];
  expect(
    keys.every((k) =>
      (el.menu as any)
        .open!.items.find((i: any) => i.id === 'chooseColumns')
        .subMenu.some((s: any) => s.id === `col:${k}`),
    ),
  ).toBe(true);
  el.columns = [{ field: 'name' }];
  await el.updateComplete;
  await treeDelay(5);
  expect(menuEl(el)).toBeNull();
  const one = await grid({ columnMenu: {}, columns: [{ field: 'code' }] });
  await one.api.showColumnMenu('code');
  await one.updateComplete;
  expect(cmItem(one, 'hide')!.getAttribute('aria-disabled')).toBe('true');
  const custom = await grid({
    columnMenu: {},
    getColumnMenuItems: (c: any) => [
      'sortAsc',
      { id: 'copy', label: `Copy ${c.header}` },
    ],
  });
  await custom.api.showColumnMenu('name');
  await custom.updateComplete;
  expect(menuEl(custom)!.textContent).toContain('Copy');
});

// ------------------------------------------------------------------ A13-F14
const sbVal = (el: any, id: string) =>
  (
    el.renderRoot.querySelector(
      `[data-panel="${id}"] .sb-value`,
    ) as HTMLElement | null
  )?.textContent?.trim();
const priced = () => [
  {
    id: 'g',
    name: 'Group',
    qty: 100,
    children: [
      { id: 'g1', name: 'One', qty: 10 },
      { id: 'g2', name: 'Two', qty: 30 },
      { id: 'g3', name: 'Bad', qty: 'n/a' },
    ],
  },
  { id: 'h', name: 'Other', qty: 7 },
];
test('TREE-A13-F14 count panels distinguish total, visible, filtered and selected and are role=status with visible labels', async () => {
  const el = await grid(
    {
      statusBar: {
        panels: ['total', 'visible', 'filtered', 'selected'],
        debounceMs: 5,
      },
      selectionMode: 'multiple',
      defaultExpandDepth: 0,
    },
    priced(),
  );
  await treeDelay(30);
  await el.updateComplete;
  expect(el.renderRoot.querySelector('.status-bar')!.getAttribute('role')).toBe(
    'status',
  );
  expect(sbVal(el, 'total')).toBe('5');
  expect(sbVal(el, 'visible')).toBe('2');
  expect(
    el.renderRoot.querySelector('[data-panel="total"] .sb-label')!.textContent,
  ).toBeTruthy();
  el.api.selectNodes(['g1', 'h']);
  await treeDelay(40);
  await el.updateComplete;
  expect(sbVal(el, 'selected')).toBe('2');
  expect(el.api.getStatusPanel('selected')!.value).toBe('2');
  el.quickSearch = 'One';
  await treeDelay(60);
  await el.updateComplete;
  expect(Number(sbVal(el, 'filtered'))).toBeLessThan(5);
});
test('TREE-A13-F14 sum and average cover selected leaves only, skip non-numeric values and show a dash with no selection', async () => {
  const el = await grid(
    {
      statusBar: {
        panels: ['sum', 'avg'],
        aggregateColumn: 'qty',
        debounceMs: 5,
      },
      selectionMode: 'multiple',
      columns: [{ field: 'name' }, { field: 'qty', type: 'number' }],
    },
    priced(),
  );
  await treeDelay(30);
  await el.updateComplete;
  expect(sbVal(el, 'sum')).toBe('–');
  el.api.selectNodes(['g', 'g1', 'g2', 'g3']);
  await treeDelay(60);
  await el.updateComplete;
  expect(sbVal(el, 'sum')).toBe('40');
  expect(sbVal(el, 'avg')).toBe('20');
});
test('TREE-A13-F14 custom panels receive the api, can subscribe and are unsubscribed on destroy; debounce coalesces bulk updates', async () => {
  const off = vi.fn();
  const seen: unknown[] = [];
  const el = await grid({
    statusBar: {
      debounceMs: 20,
      panels: [
        'total',
        {
          id: 'mine',
          label: 'Mine',
          align: 'end',
          render: ({ api }: any) => {
            seen.push(api);
            return 'custom';
          },
          onInit: () => off,
        },
      ],
    },
  });
  await treeDelay(50);
  await el.updateComplete;
  expect(sbVal(el, 'mine')).toBe('custom');
  expect(seen[0]).toBe(el.api);
  const spy = vi.spyOn(el.statusUi as any, 'compute');
  for (let i = 0; i < 20; i++) el.api.selectNodes([i % 2 ? 'a' : 'b']);
  await treeDelay(80);
  expect(spy.mock.calls.length).toBeLessThanOrEqual(3);
  el.remove();
  expect(off).toHaveBeenCalled();
});

// ------------------------------------------------------------------ A13-F15
const keyOn = (target: Element, init: KeyboardEventInit) => {
  const ev = new KeyboardEvent('keydown', {
    bubbles: true,
    composed: true,
    cancelable: true,
    ...init,
  });
  target.dispatchEvent(ev);
  return ev;
};

test('TREE-A13-F15 one isEnabled predicate governs the menu, the toolbar and the shortcut', async () => {
  let readOnly = false;
  const run = vi.fn((c: any) => `ran:${c.key}`);
  const el = await grid({
    toolbar: {
      items: [{ id: 'rename', label: 'Rename', command: 'file.rename' }],
    },
    contextMenu: true,
    getContextMenuItems: () => [{ id: 'file.rename', command: 'file.rename' }],
    commands: [
      {
        id: 'file.rename',
        label: 'Rename',
        shortcut: 'F2',
        run,
        isEnabled: () => !readOnly,
      },
    ],
  });
  await el.updateComplete;
  expect(el.api.canExecute('file.rename')).toBe(true);
  await el.api.showContextMenu('a');
  await el.updateComplete;
  const item = cmItem(el, 'file.rename')!;
  expect(item.textContent).toContain('F2');
  expect(item.getAttribute('aria-keyshortcuts')).toBe('F2');
  expect(item.getAttribute('aria-disabled')).toBeNull();
  el.api.hideContextMenu();
  readOnly = true;
  await el.api.showContextMenu('a');
  await el.updateComplete;
  expect(cmItem(el, 'file.rename')!.getAttribute('aria-disabled')).toBe('true');
  el.api.hideContextMenu();
  el.requestUpdate();
  await el.updateComplete;
  expect(tbItem(el, 'rename')!.getAttribute('aria-disabled')).toBe('true');
  expect(tbItem(el, 'rename')!.getAttribute('aria-keyshortcuts')).toBe('F2');
  const cell = rowEl(el, 'a').querySelector('.cell') as HTMLElement;
  keyOn(cell, { key: 'F2' });
  expect(run).not.toHaveBeenCalled();
  await expect(el.api.executeCommand('file.rename')).rejects.toThrow(
    /disabled/,
  );
  readOnly = false;
  keyOn(cell, { key: 'F2' });
  await treeDelay(5);
  expect(run).toHaveBeenCalledTimes(1);
  await expect(
    el.api.executeCommand('file.rename', { key: 'b' }),
  ).resolves.toBe('ran:b');
});
test('TREE-A13-F15 shortcuts skip editors and IME unless allowed, reject navigation keys, warn on conflicts and can be remapped', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const a = vi.fn();
  const b = vi.fn();
  const done = vi.fn();
  const el = await grid({
    onCommandExecuted: done,
    commands: [
      { id: 'x.nav', run: vi.fn(), shortcut: 'ArrowDown' },
      { id: 'x.a', run: a, shortcut: 'Mod+K' },
      { id: 'x.b', run: b, shortcut: 'Mod+K' },
      { id: 'x.ed', run: vi.fn(), shortcut: 'Mod+J', allowInEditor: true },
    ],
  });
  expect(warn.mock.calls.flat().join(' ')).toMatch(/navigation/);
  expect(warn.mock.calls.flat().join(' ')).toMatch(/conflicts with command/);
  expect(el.commandRegistry.get('x.nav')!.shortcut).toBeUndefined();
  const cell = rowEl(el, 'a').querySelector('.cell') as HTMLElement;
  keyOn(cell, { key: 'k', ctrlKey: true, isComposing: true });
  expect(a).not.toHaveBeenCalled();
  keyOn(cell, { key: 'k', ctrlKey: true });
  await treeDelay(5);
  expect(a).toHaveBeenCalledTimes(1);
  expect(done).toHaveBeenCalledWith(expect.objectContaining({ id: 'x.a' }));
  const input = document.createElement('input');
  cell.append(input);
  keyOn(input, { key: 'k', ctrlKey: true });
  await treeDelay(5);
  expect(a).toHaveBeenCalledTimes(1);
  el.commandRegistry.setShortcut('x.b', 'Mod+L');
  keyOn(cell, { key: 'l', ctrlKey: true });
  await treeDelay(5);
  expect(b).toHaveBeenCalledTimes(1);
  expect(el.commandRegistry.shortcutList().map((c) => c.id)).toContain('x.b');
  el.api.unregisterCommand('x.a');
  expect(el.api.canExecute('x.a')).toBe(false);
  warn.mockRestore();
});
test('TREE-A13-F15 a command unregistered while referenced is hidden and the help dialog lists shortcuts', async () => {
  const el = await grid({
    toolbar: { items: [{ id: 't', command: 'c.one' }, 'expandAll'] },
    commands: [
      { id: 'c.one', label: 'One', shortcut: 'Mod+Shift+O', run: () => 1 },
    ],
  });
  expect(tbItem(el, 't')).toBeTruthy();
  const off = el.api.registerCommand({
    id: 'c.two',
    label: 'Two',
    run: () => 2,
  });
  off();
  expect(el.api.canExecute('c.two')).toBe(false);
  el.api.unregisterCommand('c.one');
  await el.updateComplete;
  expect(tbItem(el, 't')).toBeNull();
  el.api.registerCommand({
    id: 'c.three',
    label: 'Three',
    shortcut: 'Mod+3',
    run: () => 3,
  });
  el.a11y.openKeyboardHelp?.();
  await el.updateComplete;
  expect(el.renderRoot.querySelector('[data-help]')!.textContent).toContain(
    'Three',
  );
});

// ------------------------------------------------------------------ A13-F16
test('TREE-A13-F16 getState is plain JSON with schemaVersion and round-trips', async () => {
  const el = await grid({
    defaultExpandedKeys: ['a'],
    selectionMode: 'multiple',
    defaultSelectedKeys: ['c'],
    defaultSortModel: [{ colId: 'name', sort: 'desc' }],
  });
  const s = el.api.getState();
  expect(s.schemaVersion).toBeGreaterThan(0);
  expect(JSON.parse(JSON.stringify(s))).toEqual(s);
  expect(JSON.stringify(s)).not.toContain('function');
  expect(Object.keys(s)).toEqual(
    expect.arrayContaining([
      'columns',
      'sort',
      'filters',
      'expansion',
      'selection',
      'scroll',
    ]),
  );
  const only = el.api.getState(['expansion', 'filter']);
  expect(Object.keys(only).sort()).toEqual([
    'expansion',
    'filters',
    'schemaVersion',
    'version',
  ]);
});
test('TREE-A13-F16 partial setState leaves other slices alone; stale keys and unknown columns are ignored; onStateChange fires once', async () => {
  const changed = vi.fn();
  const el = await grid({
    defaultExpandedKeys: ['a'],
    selectionMode: 'multiple',
    defaultSelectedKeys: ['c'],
    onStateChange: changed,
  });
  await treeDelay(10);
  changed.mockClear();
  const snap = el.api.getState();
  el.api.setState(
    {
      ...snap,
      expansion: { mode: 'expanded', ids: ['b', 'ghost'] },
      columns: {
        ...(snap.columns as any),
        columns: [...(snap.columns as any).columns, { id: 'nope', width: 99 }],
      },
      selection: { keys: [] },
    } as any,
    { slices: ['expansion', 'columns'] },
  );
  await treeDelay(30);
  expect(exp(el)).toContain('b');
  expect(el.getSelectedKeys()).toEqual(['c']);
  expect(changed).toHaveBeenCalledTimes(1);
  expect(el.fieldsInOrder()).not.toContain('nope');
});
test('TREE-A13-F16 initialState applies at mount; focus is restored only with the focus slice; setState announces View applied', async () => {
  const el = await grid({
    initialState: { expansion: { mode: 'expanded', ids: ['b'] } },
  });
  await treeDelay(20);
  expect(exp(el)).toContain('b');
  const said: string[] = [];
  el.addEventListener('war-announcement', (e: any) =>
    said.push(e.detail.message ?? e.detail.text ?? JSON.stringify(e.detail)),
  );
  el.api.setState(
    { version: 1, focus: { key: 'c', columnId: 'name' } } as any,
    { slices: ['focus'] },
  );
  await treeDelay(60);
  expect(el.a11y.focusedCell?.rowId).toBe('c');
  expect(said.join(' ')).toMatch(/View applied/);
  const other = await grid({});
  other.api.focusNode('a');
  await treeDelay(40);
  other.api.setState(
    {
      version: 1,
      focus: { key: 'c' },
      expansion: { mode: 'expanded', ids: [] },
    } as any,
    { slices: ['expansion'] },
  );
  await treeDelay(40);
  expect(other.a11y.focusedCell?.rowId).toBe('a');
});

// ------------------------------------------------------------------ A13-F17
const memStore = () => {
  const m = new Map<string, string>();
  return {
    m,
    get: vi.fn(async (k: string) => m.get(k) ?? null),
    set: vi.fn(async (k: string, v: string) => void m.set(k, v)),
    remove: vi.fn(async (k: string) => void m.delete(k)),
  };
};

test('TREE-A13-F17 nothing touches storage unless configured; changes are written debounced and restored on remount', async () => {
  const spy = vi.spyOn(Storage.prototype, 'getItem');
  const none = await grid({ defaultExpandedKeys: ['a'] });
  await treeDelay(20);
  expect(
    spy.mock.calls.filter((c) => String(c[0]).startsWith('war')),
  ).toHaveLength(0);
  spy.mockRestore();
  const st = memStore();
  const restored = vi.fn();
  const a = await grid({
    persistence: {
      key: 'k1',
      storage: st,
      debounceMs: 10,
      slices: ['expansion'],
    },
    onStateRestored: restored,
  });
  await treeDelay(30);
  a.api.expandNode('b');
  a.api.expandNode('a');
  await treeDelay(60);
  expect(st.set.mock.calls.length).toBeLessThanOrEqual(2);
  expect(JSON.parse(st.m.get('k1')!).expansion.ids).toEqual(
    expect.arrayContaining(['a', 'b']),
  );
  expect(Object.keys(JSON.parse(st.m.get('k1')!))).not.toContain('sort');
  const b = await grid({
    persistence: { key: 'k1', storage: st, slices: ['expansion'] },
    onStateRestored: restored,
  });
  await treeDelay(40);
  expect(exp(b)).toEqual(expect.arrayContaining(['a', 'b']));
  expect(restored).toHaveBeenCalled();
  await b.api.clearPersistedState();
  expect(st.remove).toHaveBeenCalledWith('k1');
  void none;
});
test('TREE-A13-F17 corrupt data is discarded, quota errors are reported, newer versions are ignored and migrations run', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const bad = memStore();
  bad.m.set('c', '{not json');
  await grid({ persistence: { key: 'c', storage: bad } });
  await treeDelay(40);
  expect(bad.remove).toHaveBeenCalledWith('c');
  expect(warn.mock.calls.flat().join(' ')).toMatch(/corrupt/);
  const quota = memStore();
  quota.set.mockRejectedValue(new Error('QuotaExceeded'));
  const onErr = vi.fn();
  const q = await grid({
    persistence: { key: 'q', storage: quota, debounceMs: 5 },
    onPersistenceError: onErr,
  });
  await treeDelay(20);
  q.api.expandNode('a');
  await treeDelay(40);
  expect(onErr).toHaveBeenCalled();
  const newer = memStore();
  newer.m.set(
    'n',
    JSON.stringify({ version: 9, expansion: { mode: 'expanded', ids: ['b'] } }),
  );
  const n = await grid({
    persistence: { key: 'n', storage: newer, version: 2 },
  });
  await treeDelay(40);
  expect(exp(n)).not.toContain('b');
  const old = memStore();
  old.m.set(
    'o',
    JSON.stringify({
      version: 1,
      expansion: { mode: 'expanded', ids: ['old-b'] },
    }),
  );
  const migrate = vi.fn((s: any) => ({
    ...s,
    expansion: { mode: 'expanded', ids: ['b'] },
  }));
  const o = await grid({
    persistence: { key: 'o', storage: old, version: 2, migrate },
  });
  await treeDelay(40);
  expect(migrate).toHaveBeenCalled();
  expect(exp(o)).toContain('b');
  warn.mockRestore();
});
test('TREE-A13-F17 falls back to memory without storage, flushes on pagehide and syncs tabs on storage events', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const ls = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new Error('denied');
  });
  const m = await grid({ persistence: { key: 'm', storage: 'local' } });
  await treeDelay(40);
  m.api.expandNode('a');
  await treeDelay(300);
  expect(warn.mock.calls.flat().join(' ')).toMatch(/memory/);
  ls.mockRestore();
  const st = memStore();
  const p = await grid({
    persistence: { key: 'p', storage: st, debounceMs: 5000 },
  });
  await treeDelay(30);
  p.api.expandNode('a');
  await treeDelay(10);
  expect(st.m.has('p')).toBe(false);
  window.dispatchEvent(new Event('pagehide'));
  await treeDelay(20);
  expect(st.m.has('p')).toBe(true);
  const tab = memStore();
  const t = await grid({
    persistence: { key: 't', storage: tab, syncTabs: true },
  });
  await treeDelay(30);
  tab.m.set(
    't',
    JSON.stringify({ version: 1, expansion: { mode: 'expanded', ids: ['b'] } }),
  );
  window.dispatchEvent(Object.assign(new Event('storage'), { key: 't' }));
  await treeDelay(30);
  expect(exp(t)).toContain('b');
  warn.mockRestore();
});

// ------------------------------------------------------------------ A13-F18
test('TREE-A13-F18 batch coalesces events into one per name with a shared batchId and reads see pending state', async () => {
  const el = await grid({ defaultExpandDepth: 0, selectionMode: 'multiple' });
  const seen: any[] = [];
  el.addEventListener('war-expansion-state-change', (e: any) =>
    seen.push(e.detail),
  );
  const log: any[] = [];
  el.api.on('selection-changed', (e: any) => log.push(e));
  const ended = vi.fn();
  el.onBatchEnd = ended;
  let renders = 0;
  const upd = (el as any).updated.bind(el);
  (el as any).updated = (c: any) => {
    renders++;
    upd(c);
  };
  el.api.batch(() => {
    el.api.expandNode('a');
    expect(el.api.isExpanded('a')).toBe(true);
    el.api.expandNode('b');
    el.api.selectNodes(['a', 'b']);
    expect(seen).toHaveLength(0);
    expect(el.api.getState(['expansion']).expansion!.ids).toEqual(
      expect.arrayContaining(['a', 'b']),
    );
  });
  await el.updateComplete;
  expect(seen).toHaveLength(1);
  expect(seen[0].batchId).toMatch(/^batch-/);
  expect(log).toHaveLength(1);
  expect(log[0].batchId).toBe(seen[0].batchId);
  expect(renders).toBeLessThanOrEqual(2);
  expect(ended).toHaveBeenCalledWith(
    expect.objectContaining({
      rolledBack: false,
      events: expect.arrayContaining(['expansion-state-change']),
    }),
  );
});
test('TREE-A13-F18 nested batches flatten, before-events still run per action, endBatch without begin throws', async () => {
  const before = vi.fn();
  const el = await grid({ defaultExpandDepth: 0, onBeforeExpand: before });
  const ids: string[] = [];
  el.addEventListener('war-expansion-state-change', (e: any) =>
    ids.push(e.detail.batchId),
  );
  el.api.batch(() => {
    el.api.expandNode('a');
    el.api.batch(() => el.api.expandNode('b'));
    expect(ids).toHaveLength(0);
  });
  expect(before).toHaveBeenCalledTimes(2);
  expect(ids).toHaveLength(1);
  expect(() => el.api.endBatch()).toThrow(/beginBatch/);
  const id = el.api.beginBatch();
  expect(id).toMatch(/^batch-/);
  el.api.endBatch();
});
test('TREE-A13-F18 rollback restores touched slices and emits no change events; async batches are awaited and time out', async () => {
  const el = await grid({ defaultExpandDepth: 0, selectionMode: 'multiple' });
  const seen: string[] = [];
  el.addEventListener('war-expansion-state-change', () => seen.push('x'));
  const ended = vi.fn();
  el.onBatchEnd = ended;
  expect(() =>
    el.api.batch(
      () => {
        el.api.expandNode('a');
        el.api.selectNode('c');
        throw new Error('boom');
      },
      { rollbackOnError: true },
    ),
  ).toThrow('boom');
  await treeDelay(40);
  await el.updateComplete;
  expect(exp(el)).toEqual([]);
  expect(el.getSelectedKeys()).toEqual([]);
  expect(seen).toHaveLength(0);
  expect(ended).toHaveBeenCalledWith(
    expect.objectContaining({ rolledBack: true }),
  );
  const out = await el.api.batch(async () => {
    await treeDelay(5);
    el.api.expandNode('b');
    return 7;
  });
  expect(out).toBe(7);
  expect(exp(el)).toContain('b');
  await expect(
    el.api.batch(() => new Promise(() => {}), { timeoutMs: 15 }),
  ).rejects.toThrow(/timed out/);
  const said: string[] = [];
  el.addEventListener('war-announcement', (e: any) =>
    said.push(JSON.stringify(e.detail)),
  );
  el.api.batch(() => {
    el.api.collapseNode('b');
    el.api.expandNode('c');
    el.api.expandNode('a');
  });
  await treeDelay(300);
  expect(said.length).toBeLessThanOrEqual(1);
});

// ------------------------------------------------------------------ A13-F19
const bookmarks = (calls: string[] = []) => ({
  name: 'bookmarks',
  version: '1.2.0',
  install: (c: any) => {
    let marked: string[] = [];
    c.registerCommand({
      id: 'bm.toggle',
      label: 'Bookmark',
      run: () => calls.push('toggle'),
    });
    c.registerMenuItem({ id: 'bm', label: 'Bookmark', command: 'bm.toggle' });
    c.registerToolbarItem({
      id: 'bmt',
      label: 'Bookmarks',
      command: 'bm.toggle',
    });
    c.registerStatusPanel({
      id: 'bmp',
      label: 'Marked',
      render: () => String(marked.length),
    });
    c.registerStateSlice('marked', {
      get: () => marked,
      set: (v: string[]) => (marked = v),
    });
    c.extendApi('bookmark', (k: string) => marked.push(k));
    c.on('row-expand', () => calls.push('expand'));
  },
});

test('TREE-A13-F19 a plugin contributes everywhere and uninstalling removes every contribution and listener', async () => {
  const calls: string[] = [];
  const el = await grid({
    toolbar: { items: [] },
    statusBar: { panels: [] },
    contextMenu: true,
    plugins: [bookmarks(calls)],
  });
  await el.updateComplete;
  expect(el.api.hasPlugin('bookmarks')).toBe(true);
  expect(el.api.getPlugin('bookmarks')!.contributions.length).toBeGreaterThan(
    4,
  );
  expect(tbItem(el, 'bmt')).toBeTruthy();
  expect(sbVal(el, 'bmp')).toBe('0');
  await el.api.showContextMenu('a');
  await el.updateComplete;
  expect(cmItem(el, 'bm')).toBeTruthy();
  el.api.hideContextMenu();
  (el.api as any).bookmark('a');
  expect((el.api.getState() as any).plugins['plugin:marked']).toEqual(['a']);
  el.api.expandNode('a');
  expect(calls).toContain('expand');
  el.plugins = [];
  await el.updateComplete;
  expect(el.api.hasPlugin('bookmarks')).toBe(false);
  expect(el.api.canExecute('bm.toggle')).toBe(false);
  expect((el.api as any).bookmark).toBeUndefined();
  expect(el.api.getState().plugins).toBeUndefined();
  calls.length = 0;
  el.api.collapseNode('a');
  el.api.expandNode('a');
  expect(calls).toEqual([]);
  expect(tbItem(el, 'bmt')).toBeNull();
});
test('TREE-A13-F19 dependencies install in order; cycles, missing and mismatched dependencies, duplicates and throwing plugins are isolated', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const order: string[] = [];
  const mk = (
    name: string,
    dependsOn: string[] = [],
    boom = false,
    version = '1.0.0',
  ) => ({
    name,
    version,
    dependsOn,
    install: () => {
      order.push(name);
      if (boom) throw new Error('bad');
    },
  });
  const errs: any[] = [];
  const el = await grid({
    onPluginError: (e: any) => errs.push(`${e.plugin}:${e.phase}`),
    plugins: [
      mk('c', ['b']),
      mk('b', ['a@^1.0.0']),
      mk('a'),
      mk('x', ['y']),
      mk('y', ['x']),
      mk('lonely', ['ghost']),
      mk('old', ['a@^2.0.0']),
      mk('a'),
      mk('thrower', [], true),
    ],
  });
  await el.updateComplete;
  expect(order.slice(0, 3)).toEqual(['a', 'b', 'c']);
  expect(errs).toEqual(
    expect.arrayContaining([
      'x:cycle',
      'lonely:dependency',
      'old:dependency',
      'a:duplicate',
      'thrower:install',
    ]),
  );
  expect(el.api.hasPlugin('thrower')).toBe(false);
  expect(el.api.hasPlugin('c')).toBe(true);
  expect(el.api.installPlugin(mk('late', ['nobody']))).toBe(true);
  warn.mockRestore();
});

// ------------------------------------------------------------------ A13-F20
test('TREE-A13-F20 middleware run in order, can block, transform and are disposable', async () => {
  const order: string[] = [];
  const el = await grid({ defaultExpandDepth: 0 });
  const off1 = el.api.use((a: any, next: any) => {
    order.push(`one:${a.type}`);
    return next();
  });
  el.api.use((a: any, next: any, ctx: any) => {
    order.push('two');
    return a.payload.rowId === 'b' ? ctx.block('archived') : next();
  });
  el.api.expandNode('a');
  el.api.expandNode('b');
  expect(order).toEqual(['one:expand', 'two', 'one:expand', 'two']);
  expect(exp(el)).toEqual(['a']);
  expect(el.middlewareHost.lastBlocked).toMatchObject({ reason: 'archived' });
  off1();
  order.length = 0;
  el.api.expandNode('a1');
  expect(order).toEqual(['two']);
  const stall = await grid({ defaultExpandDepth: 0 });
  stall.api.use(() => undefined);
  stall.api.expandNode('a');
  expect(exp(stall)).toEqual([]);
  const tx = await grid({});
  tx.api.use((a: any, next: any) =>
    a.type === 'transaction'
      ? next({
          ...a,
          payload: { update: [{ id: 'c', name: 'Changed', code: 'C' }] },
        })
      : next(),
  );
  tx.api.applyTransaction({
    update: [{ id: 'c', name: 'Original', code: 'C' }],
  } as any);
  expect((tx.getNodeById('c')!.row as any).name).toBe('Changed');
});
test('TREE-A13-F20 undo and redo revert and reapply actions; a batch is one step', async () => {
  const el = await grid({ defaultExpandDepth: 0, actionUndo: true });
  el.api.expandNode('a');
  el.api.expandNode('b');
  expect(el.api.canUndo()).toBe(true);
  el.api.undo();
  await treeDelay(30);
  expect(exp(el)).toEqual(['a']);
  el.api.redo();
  await treeDelay(30);
  expect(exp(el)).toEqual(expect.arrayContaining(['a', 'b']));
  el.api.collapseAll();
  el.api.batch(() => {
    el.api.expandNode('a');
    el.api.expandNode('c');
  });
  const before = el.api.canUndo();
  el.api.undo();
  await treeDelay(30);
  expect(before).toBe(true);
  expect(exp(el)).not.toContain('a');
  expect(el.commandRegistry.get('tree.undo')!.shortcut).toBe('Mod+Z');
});
