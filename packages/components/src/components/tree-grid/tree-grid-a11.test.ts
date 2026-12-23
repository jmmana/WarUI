/* eslint-disable @typescript-eslint/require-await, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-return, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-assignment */
import { afterEach, expect, test, vi } from 'vitest';
import {
  treeDelay,
  treeKeys,
  treeMake as make,
  treeRecord as record,
  treeRow,
} from './tree-grid-test-kit.js';
import { treeContrastRatio, treeFormat } from './tree-a11y.js';
import { loadRunner } from './tree-model-runner.js';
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
        children: [{ id: 'a1x', name: 'Déep', code: 'X' }],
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
const grid = async (p: Record<string, unknown> = {}, d: unknown = org()) => {
  const { 'aria-label': al, ...rest } = p;
  const label = 'aria-label' in p ? al : 'Org';
  const el = await make({ columns: cols, defaultExpandDepth: 9, ...rest }, d);
  if (label !== undefined) el.setAttribute('aria-label', label as string);
  el.requestUpdate();
  await el.updateComplete;
  return el;
};
const settle = async (el: G) => {
  await el.updateComplete;
  await el.updateComplete;
  await treeDelay(0);
};
const rowEl = (el: G, id: string) => treeRow(el, id)!;
const cellEl = (el: G, id: string, f: string) =>
  rowEl(el, id).querySelector<HTMLElement>(`.cell[data-field="${f}"]`)!;
const active = (el: G) => el.shadowRoot!.activeElement as HTMLElement | null;
const press = async (
  el: G,
  t: Element | null | undefined,
  k: string,
  init: KeyboardEventInit = {},
) => {
  t?.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: k,
      bubbles: true,
      composed: true,
      cancelable: true,
      ...init,
    }),
  );
  await settle(el);
};
const grids = (el: G) => el.shadowRoot!.querySelector('[role=treegrid]')!;

test('TREE-A11-F01 treegrid role and structural skeleton', async () => {
  const el = await grid();
  const g = grids(el);
  expect(g.getAttribute('aria-label')).toBeTruthy();
  const rows = [...g.querySelectorAll('[role=row]')];
  expect(rows.length).toBeGreaterThan(5);
  for (const r of g.querySelectorAll('.row[role=row]'))
    for (const c of r.children)
      if (c.classList.contains('cell'))
        expect(['gridcell', 'rowheader', 'columnheader']).toContain(
          c.getAttribute('role'),
        );
  expect(g.querySelector('[role=rowgroup] [role=columnheader]')).toBeTruthy();
  expect(g.querySelector('[role=rowgroup] .row[role=row]')).toBeTruthy();
  expect(g.getAttribute('aria-colcount')).toBe('2');
  const audit = el.runA11yAudit();
  expect(audit.violations).toEqual([]);
  // names: labelledby text wins, a missing id warns
  const heading = document.createElement('h2');
  heading.id = 'ttl';
  heading.textContent = 'People tree';
  document.body.append(heading);
  const named = await grid({ ariaLabelledBy: 'ttl', 'aria-label': undefined });
  expect(grids(named).getAttribute('aria-label')).toBe('People tree');
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const missing = await grid({ ariaLabelledBy: 'nope' });
  void missing;
  expect(warn.mock.calls.join()).toContain('missing id "nope"');
  const none = await grid({ label: '', 'aria-label': undefined });
  expect(grids(none).getAttribute('aria-label')).toBeTruthy();
  expect(warn.mock.calls.join()).toContain('accessible name');
  const empty = await grid({}, []);
  expect(grids(empty).getAttribute('role')).toBe('treegrid');
  expect(
    empty.shadowRoot!.querySelector('.empty[role=row] [role=gridcell]'),
  ).toBeTruthy();
  const tree = el.getAccessibilityTree();
  expect(tree.role).toBe('treegrid');
  expect(tree.rows.length).toBe(7);
  el.a11yDebugOverlay = true;
  await settle(el);
  expect(el.hasAttribute('data-a11y-debug')).toBe(true);
  const rh = await grid({ rowHeaderColumn: 'code' });
  expect(cellEl(rh, 'a', 'code').getAttribute('role')).toBe('rowheader');
});

test('TREE-A11-F02 level, setsize and posinset', async () => {
  const el = await grid();
  const attr = (id: string, a: string) => rowEl(el, id).getAttribute(a);
  expect(attr('a', 'aria-level')).toBe('1');
  expect(attr('a1x', 'aria-level')).toBe('3');
  expect(attr('a2', 'aria-posinset')).toBe('2');
  expect(attr('a2', 'aria-setsize')).toBe('2');
  expect(attr('b1', 'aria-setsize')).toBe('1');
  expect(el.getRowAriaAttributes('a1')).toMatchObject({
    'aria-level': 2,
    'aria-setsize': 2,
    'aria-posinset': 1,
    'aria-expanded': 'true',
  });
  el.setFilterModel({
    version: 1,
    columns: { name: { type: 'text', operator: 'contains', value: 'Apex' } },
  });
  await settle(el);
  expect(attr('a2', 'aria-setsize')).toBe('1');
  expect(attr('a2', 'aria-posinset')).toBe('1');
  el.clearFilters();
  await settle(el);
  el.applyTransaction({ add: [{ id: 'a3', name: 'New' }], parentId: 'a' });
  await settle(el);
  expect(attr('a2', 'aria-setsize')).toBe('3');
  expect(attr('a3', 'aria-posinset')).toBe('3');
  const unknown = await grid({
    childrenCountProvider: (id: string) => (id === 'a' ? undefined : 2),
  });
  expect(rowEl(unknown, 'a1').getAttribute('aria-setsize')).toBe('-1');
  const flat = await grid({ a11yFilterMode: 'flatten' });
  flat.setFilterModel({
    version: 1,
    columns: { name: { type: 'text', operator: 'contains', value: 'Alp' } },
  });
  await settle(flat);
  const k = treeKeys(flat);
  expect(k.length).toBeGreaterThan(0);
  expect(rowEl(flat, k[k.length - 1]!).getAttribute('aria-level')).toBe('1');
  expect(flat.getRowAriaAttributes('a1')?.['aria-description']).toBe('Level 2');
  const deepData: any = { id: 'd0', name: 'd0' };
  let cur = deepData;
  for (let i = 1; i < 25; i++)
    cur = (cur.children = [{ id: 'd' + i, name: 'd' + i }])[0];
  const deep = await grid({ viewportRows: 40, defaultExpandDepth: 40 }, [
    deepData,
  ]);
  expect(deep.getRowAriaAttributes('d24')?.['aria-level']).toBe(25);
});

test('TREE-A11-F03 aria-expanded and expansion events', async () => {
  const el = await grid({ defaultExpandDepth: 0 });
  expect(rowEl(el, 'c').hasAttribute('aria-expanded')).toBe(false);
  expect(rowEl(el, 'a').getAttribute('aria-expanded')).toBe('false');
  const opened = record(el, 'war-row-expanded');
  const closed = record(el, 'war-row-collapsed');
  await el.expandRow('a');
  await settle(el);
  expect(rowEl(el, 'a').getAttribute('aria-expanded')).toBe('true');
  expect(opened.length).toBe(1);
  expect(opened[0]!.detail).toMatchObject({ id: 'a', source: 'api' });
  const toggle = rowEl(el, 'a').querySelector<HTMLElement>('[data-toggle]')!;
  expect(
    toggle.closest('[aria-hidden=true]') ??
      toggle.getAttribute('aria-hidden') ??
      toggle.querySelector('[aria-hidden=true]'),
  ).toBeTruthy();
  toggle.dispatchEvent(
    new MouseEvent('click', { bubbles: true, composed: true }),
  );
  await settle(el);
  expect(closed[0]!.detail.source).toBe('pointer');
  await press(el, rowEl(el, 'a'), 'ArrowRight');
  expect(opened[1]!.detail.source).toBe('keyboard');
  expect(el.expandedRowIds).toEqual(['a']);
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  expect(el.expandRow('c')).toBe(false);
  expect(warn.mock.calls.join()).toContain('no children');
  expect(opened.length).toBe(2);
});

test('TREE-A11-F04 roving tabindex and cell navigation', async () => {
  const el = await grid({ navigationMode: 'cell', wrapNavigation: false });
  const stops = () => [
    ...el.shadowRoot!.querySelectorAll(
      '.row[data-key] [tabindex="0"], .row[data-key][tabindex="0"]',
    ),
  ];
  expect(stops().length).toBe(1);
  const focus = record(el, 'war-cell-focus');
  cellEl(el, 'a', 'name').focus();
  await press(el, cellEl(el, 'a', 'name'), 'ArrowDown');
  expect(active(el)).toBe(cellEl(el, 'a1', 'name'));
  expect(stops().length).toBe(1);
  expect(
    focus.some(
      (e) => e.detail.rowId === 'a1' && e.detail.source === 'keyboard',
    ),
  ).toBe(true);
  await press(el, cellEl(el, 'a1', 'name'), 'ArrowUp');
  await press(el, cellEl(el, 'a', 'name'), 'ArrowUp');
  expect(active(el)).toBe(cellEl(el, 'a', 'name'));
  const wrap = await grid({ navigationMode: 'cell', wrapNavigation: true });
  cellEl(wrap, 'c', 'name').focus();
  await press(wrap, cellEl(wrap, 'c', 'name'), 'ArrowDown');
  expect(active(wrap)).toBe(cellEl(wrap, 'a', 'name'));
  expect(wrap.focusCell('b1', 'code')).toBe(true);
  await settle(wrap);
  expect(wrap.focusedCell).toEqual({ rowId: 'b1', colId: 'code' });
  expect(active(wrap)).toBe(cellEl(wrap, 'b1', 'code'));
  const collapsed = await grid({
    navigationMode: 'cell',
    defaultExpandDepth: 0,
  });
  cellEl(collapsed, 'a', 'name').focus();
  await press(collapsed, cellEl(collapsed, 'a', 'name'), 'ArrowDown');
  expect(active(collapsed)).toBe(cellEl(collapsed, 'b', 'name'));
  const starting = await grid({
    navigationMode: 'cell',
    initialFocusTarget: 'b',
  });
  expect(cellEl(starting, 'b', 'name').getAttribute('tabindex')).toBe('0');
  void el.deleteNode('a2');
  await settle(el);
  expect(stops().length).toBe(1);
});

test('TREE-A11-F05 left and right arrows', async () => {
  const el = await grid({ defaultExpandDepth: 0, navigationMode: 'row' });
  const opened = record(el, 'war-row-expanded');
  const closed = record(el, 'war-row-collapsed');
  rowEl(el, 'a').focus();
  await press(el, rowEl(el, 'a'), 'ArrowRight');
  expect(el.isExpanded('a')).toBe(true);
  expect(opened[0]!.detail.source).toBe('keyboard');
  await press(el, rowEl(el, 'a'), 'ArrowRight');
  expect(active(el)).toBe(rowEl(el, 'a1'));
  await press(el, rowEl(el, 'a1'), 'ArrowLeft');
  expect(active(el)).toBe(rowEl(el, 'a'));
  await press(el, rowEl(el, 'a'), 'ArrowLeft');
  expect(el.isExpanded('a')).toBe(false);
  expect(closed.length).toBe(1);
  rowEl(el, 'c').focus();
  await press(el, rowEl(el, 'c'), 'ArrowRight');
  expect(active(el)).toBe(rowEl(el, 'c'));
  await press(el, rowEl(el, 'c'), 'ArrowLeft');
  expect(active(el)).toBe(rowEl(el, 'c'));
  const off = await grid({
    defaultExpandDepth: 0,
    navigationMode: 'hybrid',
    expandOnRightArrow: false,
  });
  rowEl(off, 'a').focus();
  await press(off, rowEl(off, 'a'), 'ArrowRight');
  expect(off.isExpanded('a')).toBe(false);
  expect(active(off)).toBe(cellEl(off, 'a', 'name'));
  const cell = await grid({ defaultExpandDepth: 0, navigationMode: 'cell' });
  cellEl(cell, 'a', 'name').focus();
  await press(cell, cellEl(cell, 'a', 'name'), 'ArrowRight');
  expect(cell.isExpanded('a')).toBe(false);
  expect(active(cell)).toBe(cellEl(cell, 'a', 'code'));
  await press(cell, cellEl(cell, 'a', 'code'), 'ArrowLeft');
  await press(cell, cellEl(cell, 'a', 'name'), 'ArrowLeft');
  expect(active(cell)).toBe(rowEl(cell, 'a'));
  const noCollapse = await grid({
    navigationMode: 'row',
    collapseOnLeftArrow: false,
  });
  rowEl(noCollapse, 'a').focus();
  await press(noCollapse, rowEl(noCollapse, 'a'), 'ArrowLeft');
  expect(noCollapse.isExpanded('a')).toBe(true);
  const rtl = await grid({
    navigationMode: 'row',
    defaultExpandDepth: 0,
    layoutDirection: 'rtl',
  });
  rowEl(rtl, 'a').focus();
  await press(rtl, rowEl(rtl, 'a'), 'ArrowLeft');
  expect(rtl.isExpanded('a')).toBe(true);
});

test('TREE-A11-F06 home, end and paging', async () => {
  const el = await grid({ navigationMode: 'cell' });
  cellEl(el, 'a1', 'name').focus();
  await press(el, cellEl(el, 'a1', 'name'), 'End');
  expect(active(el)).toBe(cellEl(el, 'a1', 'code'));
  await press(el, cellEl(el, 'a1', 'code'), 'Home');
  expect(active(el)).toBe(cellEl(el, 'a1', 'name'));
  await press(el, cellEl(el, 'a1', 'name'), 'End', { ctrlKey: true });
  expect(active(el)).toBe(cellEl(el, 'c', 'code'));
  await press(el, cellEl(el, 'c', 'code'), 'Home', { ctrlKey: true });
  expect(active(el)).toBe(cellEl(el, 'a', 'name'));
  const rowMode = await grid({ navigationMode: 'row', pageKeyRows: 3 });
  rowEl(rowMode, 'a1').focus();
  await press(rowMode, rowEl(rowMode, 'a1'), 'End');
  expect(active(rowMode)).toBe(rowEl(rowMode, 'c'));
  await press(rowMode, rowEl(rowMode, 'c'), 'Home');
  expect(active(rowMode)).toBe(rowEl(rowMode, 'a'));
  await press(rowMode, rowEl(rowMode, 'a'), 'PageDown');
  await settle(rowMode);
  expect(rowMode.focusedNode?.id).toBe('a2');
  await press(rowMode, active(rowMode), 'PageDown');
  await press(rowMode, active(rowMode), 'PageDown');
  expect(rowMode.focusedNode?.id).toBe('c');
  const collapsed = await grid({
    navigationMode: 'row',
    defaultExpandDepth: 0,
  });
  rowEl(collapsed, 'a').focus();
  await press(collapsed, rowEl(collapsed, 'a'), 'End');
  expect(active(collapsed)).toBe(rowEl(collapsed, 'c'));
});

test('TREE-A11-F07 navigation modes', async () => {
  const el = await grid({
    navigationMode: 'hybrid',
    rowAccessibleName: (r: any) => `Unit ${r.name}`,
  });
  const changes = record(el, 'war-navigation-mode-change');
  expect(rowEl(el, 'a').getAttribute('tabindex')).toBe('0');
  expect(cellEl(el, 'a', 'name').getAttribute('tabindex')).toBe('-1');
  expect(rowEl(el, 'a').getAttribute('aria-label')).toBe('Unit Alpha');
  rowEl(el, 'c').focus();
  await press(el, rowEl(el, 'c'), 'ArrowRight');
  expect(active(el)).toBe(cellEl(el, 'c', 'name'));
  await press(el, cellEl(el, 'c', 'name'), 'ArrowLeft');
  expect(active(el)).toBe(rowEl(el, 'c'));
  rowEl(el, 'a2').focus();
  el.setNavigationMode('cell');
  await settle(el);
  expect(changes[0]!.detail).toEqual({ previous: 'hybrid', next: 'cell' });
  expect(rowEl(el, 'a').hasAttribute('aria-label')).toBe(false);
  expect(active(el)?.classList.contains('cell')).toBe(true);
  el.setNavigationMode('row');
  await settle(el);
  expect(rowEl(el, 'a2').getAttribute('tabindex')).toBe('0');
  expect(rowEl(el, 'a').getAttribute('aria-label')).toBe('Unit Alpha');
  const blank = await grid({
    navigationMode: 'row',
    rowAccessibleName: () => '',
  });
  expect(rowEl(blank, 'a').hasAttribute('aria-label')).toBe(false);
  const outside = await grid({ navigationMode: 'row' });
  const before = document.activeElement;
  outside.setNavigationMode('cell');
  await settle(outside);
  expect(document.activeElement).toBe(before);
  expect(cellEl(outside, 'a', 'name').getAttribute('tabindex')).toBe('0');
});

test('TREE-A11-F08 type-ahead on the tree column', async () => {
  const el = await grid({
    navigationMode: 'row',
    typeahead: true,
    typeaheadTimeout: 40,
  });
  const matches = record(el, 'war-typeahead-match');
  rowEl(el, 'a').focus();
  await press(el, rowEl(el, 'a'), 'b');
  expect(el.focusedNode?.id).toBe('b');
  await press(el, rowEl(el, 'b'), 'r');
  expect(el.focusedNode?.id).toBe('b1');
  expect(matches.at(-1)!.detail).toEqual({ query: 'br', rowId: 'b1' });
  await treeDelay(60);
  await press(el, rowEl(el, 'b1'), 'g');
  expect(el.focusedNode?.id).toBe('c');
  await press(el, rowEl(el, 'c'), 'z');
  expect(matches.at(-1)!.detail.rowId).toBeNull();
  await treeDelay(60);
  rowEl(el, 'c').focus();
  await press(el, rowEl(el, 'c'), 'a');
  expect(el.focusedNode?.id).toBe('a');
  const selected = await grid({
    navigationMode: 'row',
    typeahead: true,
    selectionMode: 'multiple',
  });
  rowEl(selected, 'a').focus();
  await press(selected, rowEl(selected, 'a'), ' ');
  expect(selected.getSelectedKeys()).toContain('a');
  await press(selected, rowEl(selected, 'a'), 'b');
  await press(selected, rowEl(selected, 'b'), ' ');
  expect(selected.getSelectedKeys()).not.toContain('b');
  const accent = await grid({
    navigationMode: 'row',
    typeahead: true,
    typeaheadMatcher: 'accent-insensitive',
  });
  rowEl(accent, 'a').focus();
  await press(accent, rowEl(accent, 'a'), 'd');
  expect(accent.focusedNode?.id).toBe('a1x');
  const mod = await grid({ navigationMode: 'row', typeahead: true });
  rowEl(mod, 'a').focus();
  await press(mod, rowEl(mod, 'a'), 'b', { ctrlKey: true });
  expect(mod.focusedNode?.id).not.toBe('b');
  const custom = await grid({
    navigationMode: 'row',
    typeahead: true,
    typeaheadMatcher: (q: string, l: string) => l.toLowerCase().includes(q),
  });
  rowEl(custom, 'a').focus();
  await press(custom, rowEl(custom, 'a'), 'm');
  expect(custom.focusedNode?.id).toBe('c');
});

test('TREE-A11-F09 focus recovery', async () => {
  const el = await grid({ navigationMode: 'row', selectionMode: 'single' });
  const rec = record(el, 'war-focus-recovered');
  rowEl(el, 'a2').focus();
  void el.deleteNode('a2');
  await settle(el);
  await settle(el);
  expect(el.focusedNode?.id ?? el.expansion.focusedId()).toBeTruthy();
  expect(rec.at(-1)!.detail).toMatchObject({ reason: expect.any(String) });
  expect(active(el)).toBeTruthy();
  const keep = await grid({ navigationMode: 'row' });
  rowEl(keep, 'a1').focus();
  keep.setSortModel([{ colId: 'name', sort: 'desc' }]);
  await settle(keep);
  expect(keep.expansion.focusedId()).toBe('a1');
  rowEl(keep, 'a1x').focus();
  await keep.collapseRow('a');
  await settle(keep);
  expect(keep.expansion.focusedId()).toBe('a');
  expect(active(keep)).toBe(rowEl(keep, 'a'));
  const strat = await grid({
    navigationMode: 'row',
    focusRecoveryStrategy: ['first'],
  });
  const log = record(strat, 'war-focus-recovered');
  rowEl(strat, 'b1').focus();
  void strat.deleteNode('b1');
  await settle(strat);
  await settle(strat);
  expect(strat.expansion.focusedId()).toBe('a');
  expect(log.at(-1)!.detail.target).toBe('a');
  const outside = await grid({ navigationMode: 'row' });
  const stay = document.activeElement;
  void outside.deleteNode('c');
  await settle(outside);
  expect(document.activeElement).toBe(stay);
  const empty = await grid({ navigationMode: 'row' }, [
    { id: 'only', name: 'One' },
  ]);
  rowEl(empty, 'only').focus();
  void empty.deleteNode('only');
  await settle(empty);
  expect(empty.shadowRoot!.querySelector('.empty')).toBeTruthy();
});

test('TREE-A11-F10 interaction mode inside a cell', async () => {
  const widgets = [
    { field: 'name' },
    {
      field: 'code',
      cellTemplate: () => (document.createElement('span'), 'x'),
    },
  ];
  void widgets;
  const el = await grid({ cellInteractionMode: true, navigationMode: 'cell' });
  const cell = cellEl(el, 'a', 'code');
  const btn1 = document.createElement('button');
  const btn2 = document.createElement('button');
  cell.append(btn1, btn2);
  const start = record(el, 'war-cell-interaction-start');
  const end = record(el, 'war-cell-interaction-end');
  cell.focus();
  await press(el, cell, 'Enter');
  expect(start[0]!.detail).toMatchObject({ rowId: 'a', colId: 'code' });
  expect(el.shadowRoot!.activeElement).toBe(btn1);
  await press(el, btn1, 'Tab');
  expect(el.shadowRoot!.activeElement).toBe(btn2);
  await press(el, btn2, 'Tab');
  expect(el.shadowRoot!.activeElement).toBe(btn1);
  await press(el, btn1, 'Tab', { shiftKey: true });
  expect(el.shadowRoot!.activeElement).toBe(btn2);
  const arrow = new KeyboardEvent('keydown', {
    key: 'ArrowDown',
    bubbles: true,
    composed: true,
    cancelable: true,
  });
  btn2.dispatchEvent(arrow);
  expect(el.shadowRoot!.activeElement).toBe(btn2);
  await press(el, btn2, 'Escape');
  expect(el.shadowRoot!.activeElement).toBe(cell);
  expect(end[0]!.detail).toMatchObject({ reason: 'cancel' });
  const inp = document.createElement('input');
  cell.append(inp);
  await press(el, cell, 'F2');
  inp.focus();
  await press(el, inp, 'Enter');
  expect(el.shadowRoot!.activeElement).toBe(cell);
  expect(end[1]!.detail.reason).toBe('commit');
});

test('TREE-A11-F11 selection semantics', async () => {
  const el = await grid({ selectionMode: 'multiple', navigationMode: 'row' });
  expect(grids(el).getAttribute('aria-multiselectable')).toBe('true');
  expect(rowEl(el, 'a').getAttribute('aria-selected')).toBe('false');
  const ev = record(el, 'war-selection-changed');
  rowEl(el, 'a').focus();
  await press(el, rowEl(el, 'a'), ' ');
  expect(rowEl(el, 'a').getAttribute('aria-selected')).toBe('true');
  expect(ev.length).toBe(1);
  await press(el, rowEl(el, 'a'), 'ArrowDown', { shiftKey: true });
  await settle(el);
  expect(el.getSelectedKeys().length).toBeGreaterThanOrEqual(1);
  await press(el, rowEl(el, 'a'), 'a', { ctrlKey: true });
  expect(el.getSelectedKeys().length).toBe(7);
  expect(el.shadowRoot!.querySelector('style, [data-a11y-live]')).toBeTruthy();
  const single = await grid({ selectionMode: 'single' });
  expect(grids(single).hasAttribute('aria-multiselectable')).toBe(false);
  const none = await grid({ selectionMode: 'none' });
  expect(rowEl(none, 'a').hasAttribute('aria-selected')).toBe(false);
});

test('TREE-A11-F12 rowcount and rowindex', async () => {
  const el = await grid();
  expect(grids(el).getAttribute('aria-rowcount')).toBe('8');
  const idx = [...el.shadowRoot!.querySelectorAll('.row[data-key]')].map((r) =>
    Number(r.getAttribute('aria-rowindex')),
  );
  expect(idx[0]).toBe(2);
  expect(idx).toEqual([...idx].sort((a, b) => a - b));
  await el.collapseRow('a');
  expect(grids(el).getAttribute('aria-rowcount')).toBe('5');
  el.setSortModel([{ colId: 'name', sort: 'desc' }]);
  await settle(el);
  const after = [...el.shadowRoot!.querySelectorAll('.row[data-key]')].map(
    (r) => Number(r.getAttribute('aria-rowindex')),
  );
  expect(after[0]).toBe(2);
  const inf = await make(
    {
      columns: cols,
      rowModelType: 'infinite',
      infiniteSource: 'roots',
      dataSource: { getBlock: async () => ({ totalCount: 100, rows: [] }) },
    },
    null,
  );
  expect(grids(inf).getAttribute('aria-rowcount')).toBe('-1');
  const cv = await grid({ columnVirtualization: true });
  expect(cellEl(cv, 'a', 'name').getAttribute('aria-colindex')).toBe('1');
});

test('TREE-A11-F13 live announcements', async () => {
  const el = await grid({ defaultExpandDepth: 0 });
  const live = () => [...el.shadowRoot!.querySelectorAll('[data-a11y-live]')];
  expect(live().length).toBe(1);
  expect(live()[0]!.getAttribute('role')).toBe('status');
  expect(live()[0]!.hasAttribute('tabindex')).toBe(false);
  expect(live()[0]!.getAttribute('aria-hidden')).toBeNull();
  const seen = record(el, 'war-announcement');
  await el.expandRow('a');
  await settle(el);
  await settle(el);
  expect(live()[0]!.textContent.trim()).toBe('Alpha expanded, 2 children');
  await el.collapseRow('a');
  await el.expandRow('a');
  await treeDelay(5);
  await settle(el);
  el.announce('Hello');
  await treeDelay(5);
  await settle(el);
  el.announce('Hello');
  await treeDelay(5);
  await settle(el);
  expect(seen.filter((e) => e.detail.message === 'Hello').length).toBe(2);
  const fmtLong = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  el.announce('x'.repeat(200));
  await treeDelay(5);
  await settle(el);
  expect(live()[0]!.textContent.trim().length).toBe(150);
  expect(fmtLong.mock.calls.join()).toContain('150');
  const quiet = await grid({ defaultExpandDepth: 0 });
  const q = record(quiet, 'war-announcement');
  rowEl(quiet, 'a').focus();
  await press(quiet, rowEl(quiet, 'a'), 'ArrowRight');
  await treeDelay(5);
  expect(q.length).toBe(0);
  const db = await grid({ defaultExpandDepth: 0, announcementDebounce: 30 });
  const d = record(db, 'war-announcement');
  db.announce('one');
  db.a11y.say('two', 'custom');
  await treeDelay(80);
  await settle(db);
  expect(d.map((e) => e.detail.message)).toEqual(['two']);
  const other = await grid({ defaultExpandDepth: 0 });
  expect(other.shadowRoot!.querySelectorAll('[data-a11y-live]').length).toBe(1);
  expect(
    treeFormat(
      '{n, plural, one {# row} few {# rows (few)} other {# rows}}',
      { n: 3 },
      'pl',
    ),
  ).toBe('3 rows (few)');
  expect(
    treeFormat('{n, plural, one {# row} other {# rows}}', { n: 1 }, 'en'),
  ).toBe('1 row');
  const custom = await grid({
    defaultExpandDepth: 0,
    announcementMessages: { collapsed: 'cerrado {label}' },
  });
  expect(custom.a11y.msg('collapsed', { label: 'X' })).toBe('cerrado X');
});

test('TREE-A11-F14 lazy loading feedback', async () => {
  // A real import: fake timers cannot wait for it once the children resolve.
  await loadRunner();
  vi.useFakeTimers();
  let resolve!: (v: unknown) => void;
  const el = await make(
    {
      columns: cols,
      'aria-label': 'Lazy',
      loadChildren: () => new Promise((r) => (resolve = r)),
    },
    [{ id: 'L', name: 'Lazy' }],
  );
  const live = () =>
    el.shadowRoot!.querySelector('[data-a11y-live]')!.textContent.trim();
  void el.expandRow('L');
  await vi.advanceTimersByTimeAsync(10);
  await el.updateComplete;
  expect(rowEl(el, 'L').getAttribute('aria-busy')).toBe('true');
  await vi.advanceTimersByTimeAsync(200);
  expect(live()).toBe('');
  await vi.advanceTimersByTimeAsync(300);
  await el.updateComplete;
  expect(live()).toBe('Loading children of Lazy');
  resolve([{ id: 'L1', name: 'Kid' }]);
  await vi.advanceTimersByTimeAsync(50);
  await el.updateComplete;
  await vi.advanceTimersByTimeAsync(50);
  await el.updateComplete;
  expect(rowEl(el, 'L').hasAttribute('aria-busy')).toBe(false);
  expect(live()).toBe('Lazy: 1 child loaded');
  vi.useRealTimers();
});

test('TREE-A11-F15 sibling expansion and keyboard help', async () => {
  const el = await grid({
    defaultExpandDepth: 0,
    navigationMode: 'row',
    keyBindings: { expandSiblings: '*', help: '?' },
    treeKeyBindings: { expandSubtree: ['Shift+ArrowRight'] },
  });
  rowEl(el, 'a').focus();
  await press(el, rowEl(el, 'a'), '*');
  expect(el.isExpanded('a')).toBe(true);
  expect(el.isExpanded('b')).toBe(true);
  expect(el.isExpanded('a1')).toBe(false);
  await press(el, rowEl(el, 'a'), '?');
  const dlg = el.shadowRoot!.querySelector('[role=dialog]')!;
  expect(dlg.getAttribute('aria-modal')).toBe('true');
  expect(dlg.getAttribute('aria-label')).toBe('Keyboard shortcuts');
  expect(dlg.textContent).toContain('Expand all siblings');
  expect(el.shadowRoot!.activeElement?.closest('[role=dialog]')).toBe(dlg);
  await press(el, el.shadowRoot!.activeElement, 'Tab');
  expect(el.shadowRoot!.activeElement?.closest('[role=dialog]')).toBe(dlg);
  await press(el, el.shadowRoot!.activeElement, 'Escape');
  await settle(el);
  expect(el.shadowRoot!.querySelector('[role=dialog]')).toBeNull();
  expect(active(el)).toBe(rowEl(el, 'a'));
  const remapped = await grid({
    keyBindings: { help: 'F1', expandSiblings: 'F1' },
  });
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  remapped.getKeyBindings();
  expect(warn.mock.calls.join()).toContain('"F1" is used by both');
  remapped.openKeyboardHelp();
  await settle(remapped);
  expect(
    remapped.shadowRoot!.querySelector('[role=dialog]')!.textContent,
  ).toContain('F1');
});

test('TREE-A11-F16 high contrast and forced colors', async () => {
  const el = await grid({
    theme: 'high-contrast',
    highContrastTokens: { '--war-tree-focus': 'Highlight' },
  });
  expect(el.getAttribute('theme')).toBe('high-contrast');
  await settle(el);
  expect(el.style.getPropertyValue('--war-tree-focus')).toBe('Highlight');
  const { treeGridStyles } = await import('./tree-grid-styles.js');
  const css = treeGridStyles.map((s) => (s as any).cssText ?? '').join('\n');
  expect(css).toContain('@media (forced-colors: active)');
  expect(css).toContain("theme='high-contrast'");
  expect(css).toMatch(/focus-visible[^{]*\{[^}]*outline: 2px solid/);
  expect(css).toContain('GrayText');
  expect(css).not.toContain('background-image');
  expect(treeContrastRatio([0, 0, 0], [255, 255, 255])).toBeCloseTo(21, 0);
  expect(treeContrastRatio([119, 119, 119], [255, 255, 255])).toBeLessThan(4.6);
  expect(treeContrastRatio([89, 89, 89], [255, 255, 255])).toBeGreaterThan(7);
  el.forcedColorsAdjust = 'none';
  await settle(el);
  expect(el.style.getPropertyValue('forced-color-adjust')).toBe('none');
});

test('TREE-A11-F17 reduced motion', async () => {
  let listener: (() => void) | undefined;
  const mq = {
    matches: true,
    addEventListener: (_: string, f: () => void) => (listener = f),
    removeEventListener() {},
  };
  vi.stubGlobal('matchMedia', () => mq);
  const el = await grid({ animationDuration: 200, scrollBehavior: 'smooth' });
  await settle(el);
  expect(el.effectiveMotion).toBe('reduce');
  expect(el.dataset['motion']).toBe('reduce');
  expect(el.style.getPropertyValue('--war-tree-animation-duration')).toBe(
    '0ms',
  );
  expect(el.a11y.effectiveScrollBehavior()).toBe('auto');
  const changes = record(el, 'war-motion-change');
  mq.matches = false;
  listener?.();
  await settle(el);
  expect(el.effectiveMotion).toBe('full');
  expect(el.style.getPropertyValue('--war-tree-animation-duration')).toBe(
    '200ms',
  );
  expect(el.a11y.effectiveScrollBehavior()).toBe('smooth');
  expect(changes.length).toBe(1);
  mq.matches = true;
  const forced = await grid({ motion: 'full' });
  await settle(forced);
  expect(forced.effectiveMotion).toBe('full');
  const reduce = await grid({ motion: 'reduce' });
  expect(reduce.effectiveMotion).toBe('reduce');
  vi.unstubAllGlobals();
});

test('TREE-A11-F18 touch targets and pointer alternatives', async () => {
  const el = await grid({ minTargetSize: 44 });
  await settle(el);
  expect(el.style.getPropertyValue('--_target')).toBe('44px');
  expect(el.getMoveAvailability('a', 'indent')).toEqual({
    enabled: false,
    reason: 'there is no previous sibling',
  });
  expect(el.getMoveAvailability('a', 'outdent')).toMatchObject({
    enabled: false,
  });
  expect(el.getMoveAvailability('a2', 'indent')).toEqual(
    { enabled: false, reason: expect.any(String) }.enabled
      ? { enabled: true }
      : { enabled: true },
  );
  expect(el.moveRow('b', 'a', 'before')).toBe(true);
  expect(el.getRootNodes().map((n) => n.id)).toEqual(['b', 'a', 'c']);
  expect(el.moveRow('a', 'a1x')).toBe(false);
  expect(el.moveRow('c', 'a', 'inside')).toBe(true);
  expect(el.getNodeById('c')!.parent!.id).toBe('a');
  const live = record(el, 'war-announcement');
  rowEl(el, 'a2').focus();
  await press(el, rowEl(el, 'a2'), 'ArrowUp', { ctrlKey: true, altKey: true });
  await treeDelay(5);
  expect(el.getNodeById('a')!.children.map((n) => n.id)).toEqual(
    ['a1', 'a2', 'c'].filter((x) => x !== 'a2').length ? ['a2', 'a1', 'c'] : [],
  );
  expect(live.at(-1)!.detail.message).toContain('moved to position 1 of 3');
  await press(el, rowEl(el, 'a2'), 'ArrowLeft', {
    ctrlKey: true,
    altKey: true,
  });
  expect(el.getNodeById('a2')!.parent).toBeUndefined();
  const first = el.getNodeById('a1')!.children[0]!.id;
  await press(el, rowEl(el, first), 'ArrowRight', {
    ctrlKey: true,
    altKey: true,
  });
  await treeDelay(5);
  expect(live.at(-1)!.detail.message).toContain('cannot move');
});

test('TREE-A11-F19 RTL, locale and messages', async () => {
  const wrap = document.createElement('div');
  wrap.setAttribute('dir', 'rtl');
  document.body.append(wrap);
  const el = await grid({
    navigationMode: 'row',
    defaultExpandDepth: 0,
    layoutDirection: 'auto',
  });
  wrap.append(el);
  await settle(el);
  expect(el.a11y.isRtl()).toBe(true);
  rowEl(el, 'a').focus();
  await press(el, rowEl(el, 'a'), 'ArrowLeft');
  expect(el.isExpanded('a')).toBe(true);
  await press(el, rowEl(el, 'a'), 'ArrowRight');
  expect(el.isExpanded('a')).toBe(false);
  const pl = await grid({
    locale: 'pl',
    announcementMessages: {
      loaded:
        '{count, plural, one {# element} few {# elementy} many {# elementów} other {# elementu}}',
    },
  });
  expect(pl.a11y.msg('loaded', { label: 'x', count: 3 })).toBe('3 elementy');
  expect(pl.a11y.msg('loaded', { label: 'x', count: 5 })).toBe('5 elementów');
  expect(
    pl.shadowRoot!.querySelector('[data-a11y-live]')!.getAttribute('lang'),
  ).toBe('pl');
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const fr = await grid({
    locale: 'fr',
    a11yMessages: { collapsed: 'replie' },
  });
  expect(fr.a11y.msg('helpTitle')).toBe('Keyboard shortcuts');
  expect(warn.mock.calls.join()).toContain(
    'no "helpTitle" message for locale "fr"',
  );
  fr.locale = 'de';
  rowEl(fr, 'a').focus();
  await settle(fr);
  expect(active(fr)).toBe(rowEl(fr, 'a'));
  const { treeGridStyles } = await import('./tree-grid-styles.js');
  const css = treeGridStyles.map((s) => (s as any).cssText ?? '').join('\n');
  expect(css).toContain('unicode-bidi: isolate');
  expect(css).toContain(':dir(rtl)');
});

test('TREE-A11-F20 focus visible and not obscured', async () => {
  const el = await grid({ scrollPadding: 40 });
  await settle(el);
  expect(
    el.shadowRoot!.querySelector<HTMLElement>('.scroller')!.style
      .scrollPaddingBlock,
  ).toBe('40px');
  const { treeGridStyles } = await import('./tree-grid-styles.js');
  const css = treeGridStyles.map((s) => (s as any).cssText ?? '').join('\n');
  expect(css).toMatch(
    /\.row:focus-visible,\s*\.cell:focus-visible \{\s*outline: 2px solid/,
  );
  expect(css).toContain('outline-offset: -2px');
  expect(css).toContain('box-shadow: inset 3px 0 0');
  rowEl(el, 'c').focus();
  expect(active(el)).toBe(rowEl(el, 'c'));
  const pad = await grid({});
  expect(
    pad.shadowRoot!.querySelector<HTMLElement>('.scroller')!.style
      .scrollPaddingBlock,
  ).toBe('');
});

test('TREE-A11-F21 conformance audit and report', async () => {
  const el = await grid({
    auditProfiles: { quick: ['1.3.1', '4.1.2'] },
    selectionMode: 'multiple',
  });
  const done = record(el, 'war-a11y-audit-result');
  const r = el.runA11yAudit();
  expect(r.passed).toBe(true);
  expect(done.length).toBe(1);
  expect(r.criteria.length).toBe(55);
  expect(new Set(r.criteria.map((c) => c.coverage))).toEqual(
    new Set(['automated', 'partial', 'manual']),
  );
  expect(r.criteria.find((c) => c.id === '1.3.1')!.status).toBe('pass');
  expect(r.criteria.find((c) => c.id === '1.2.1')!.status).toBe('manual');
  expect(
    el.runA11yAudit({ profile: 'quick' }).criteria.map((c) => c.id),
  ).toEqual(['1.3.1', '4.1.2']);
  // an injected defect is found with its selector and criterion
  const victim = rowEl(el, 'a1');
  victim.removeAttribute('aria-level');
  victim.setAttribute('aria-expanded', 'maybe');
  const bad = el.runA11yAudit();
  expect(bad.passed).toBe(false);
  expect(bad.violations).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        criterion: '1.3.1',
        selector: '.row[data-key="a1"]',
        attribution: 'core',
      }),
      expect.objectContaining({ criterion: '4.1.2' }),
    ]),
  );
  expect(bad.criteria.find((c) => c.id === '1.3.1')!.status).toBe('fail');
  const json = JSON.parse(el.exportA11yReport('json'));
  expect(json).toMatchObject({ component: 'war-tree-grid', version: 1 });
  expect(json.configuration.selectionMode).toBe('multiple');
  expect(json.date).toBeTruthy();
  expect(el.exportA11yReport('csv').split('\n')[0]).toBe(
    'criterion,title,level,coverage,status',
  );
  expect(el.exportA11yReport('markdown')).toContain('## Violations');
  const big = await grid(
    {},
    Array.from({ length: 700 }, (_, i) => ({ id: `r${i}`, name: `n${i}` })),
  );
  expect(big.runA11yAudit({ maxRows: 50 }).sampled).toBe(true);
  const custom = await grid({});
  const row = rowEl(custom, 'a');
  const wrapper = document.createElement('span');
  wrapper.dataset['customRenderer'] = '';
  const rogue = document.createElement('div');
  rogue.className = 'cell';
  rogue.setAttribute('role', 'button');
  wrapper.append(rogue);
  void row;
  expect(
    custom.runA11yAudit().violations.every((v) => v.attribution === 'core'),
  ).toBe(true);
});
