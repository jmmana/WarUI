import { afterEach, expect, test, vi } from 'vitest';
import {
  treeDelay,
  treeKeys,
  treeMake as make,
  treeRecord as record,
  treeRow,
} from './tree-grid-test-kit.js';
import { treeGridStyles } from './tree-grid-styles.js';
import type { WarTreeGrid } from './war-tree-grid.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

const org = () => [
  {
    id: 'r1',
    name: 'East',
    amount: 10,
    children: [
      {
        id: 'o1',
        name: 'Office B',
        amount: 5,
        children: [
          { id: 'e1', name: 'Zed', amount: 30 },
          { id: 'e2', name: 'Amy', amount: 10 },
          { id: 'e3', name: 'Bob', amount: 20 },
        ],
      },
      {
        id: 'o2',
        name: 'Office A',
        amount: 9,
        children: [
          { id: 'e4', name: 'Cat', amount: 15 },
          { id: 'e5', name: 'Dan', amount: 5 },
        ],
      },
    ],
  },
  {
    id: 'r2',
    name: 'West',
    amount: 1,
    children: [
      {
        id: 'o3',
        name: 'Office C',
        amount: 2,
        children: [{ id: 'e6', name: 'Eve', amount: 7 }],
      },
    ],
  },
];
const cols = [{ field: 'name' }, { field: 'amount', type: 'number' }];
const open = { defaultExpandDepth: 9, columns: cols };
const d = (e: CustomEvent) =>
  e.detail as { source?: string; added?: string[]; removed?: string[] };
const click = async (
  el: WarTreeGrid,
  id: string,
  init: MouseEventInit = {},
) => {
  treeRow(el, id)!.dispatchEvent(
    new MouseEvent('click', { bubbles: true, composed: true, ...init }),
  );
  await el.updateComplete;
};
const press = async (
  el: WarTreeGrid,
  id: string,
  key: string,
  init: KeyboardEventInit = {},
) => {
  const ev = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    composed: true,
    cancelable: true,
    ...init,
  });
  treeRow(el, id)!.dispatchEvent(ev);
  await el.updateComplete;
  return ev;
};
const sel = (el: WarTreeGrid) => el.getSelectedKeys().sort();
const box = (el: WarTreeGrid, id: string) =>
  treeRow(el, id)!.querySelector<HTMLElement>('[data-select]')!;
const cb = async (el: WarTreeGrid, id: string) => {
  box(el, id).click();
  await el.updateComplete;
};

test('TREE-A05-F01 selects one row at a time', async () => {
  const el = await make({ ...open, selectionMode: 'single' }, org());
  const changed = record(el, 'war-selection-changed');
  await click(el, 'r1');
  await click(el, 'o1');
  expect(sel(el)).toEqual(['o1']);
  expect(changed).toHaveLength(2);
  expect(d(changed[1]!).added).toEqual(['o1']);
  expect(d(changed[1]!).removed).toEqual(['r1']);
  expect(el.getSelectedRows()).toHaveLength(1);
  expect(treeRow(el, 'o1')!.getAttribute('aria-selected')).toBe('true');
  treeRow(el, 'o1')!.querySelector<HTMLElement>('[data-toggle]')!.click();
  await el.updateComplete;
  expect(sel(el)).toEqual(['o1']);
  await click(el, 'o1');
  expect(sel(el)).toEqual(['o1']);
  el.allowDeselectOnClick = true;
  await click(el, 'o1');
  expect(sel(el)).toEqual([]);
  el.selectionMode = 'none';
  await click(el, 'r1');
  await el.updateComplete;
  expect(
    el.shadowRoot!.querySelectorAll('[aria-selected="true"]'),
  ).toHaveLength(0);
});

test('TREE-A05-F02 selects with ctrl and shift modifiers', async () => {
  const el = await make({ ...open, selectionMode: 'multiple' }, org());
  await click(el, 'e1');
  await click(el, 'e3', { shiftKey: true });
  expect(sel(el)).toEqual(['e1', 'e2', 'e3']);
  await click(el, 'r2', { ctrlKey: true });
  expect(sel(el)).toEqual(['e1', 'e2', 'e3', 'r2']);
  await click(el, 'e2', { metaKey: true });
  expect(sel(el)).toEqual(['e1', 'e3', 'r2']);
  await click(el, 'e6', { ctrlKey: true, shiftKey: true });
  expect(sel(el)).toEqual([
    'e1',
    'e2',
    'e3',
    'e4',
    'e5',
    'e6',
    'o2',
    'o3',
    'r2',
  ]);
  await click(el, 'e4');
  expect(sel(el)).toEqual(['e4']);
  await click(el, 'e5', { shiftKey: true });
  expect(sel(el)).toEqual(['e4', 'e5']);
  expect(el.clearSelection()).toBe(true);
  // Collapsed descendants are excluded unless the option is on.
  void el.collapseRow('o1');
  await el.updateComplete;
  await click(el, 'r1');
  await click(el, 'o2', { shiftKey: true });
  expect(sel(el)).toEqual(['o1', 'o2', 'r1']);
  el.rangeIncludesCollapsed = true;
  await click(el, 'r1');
  await click(el, 'o2', { shiftKey: true });
  expect(sel(el)).toEqual(['e1', 'e2', 'e3', 'o1', 'o2', 'r1']);
});

test('TREE-A05-F03 selects from the keyboard', async () => {
  const el = await make({ ...open, selectionMode: 'multiple' }, org());
  await press(el, 'e1', ' ');
  expect(sel(el)).toEqual(['e1']);
  await press(el, 'e1', ' ');
  expect(sel(el)).toEqual([]);
  await press(el, 'e1', 'ArrowDown', { shiftKey: true });
  await press(el, 'e2', 'ArrowDown', { shiftKey: true });
  expect(sel(el)).toEqual(['e1', 'e2', 'e3']);
  await press(el, 'e3', 'ArrowUp', { shiftKey: true });
  expect(sel(el)).toEqual(['e1', 'e2']);
  await press(el, 'e2', 'ArrowDown', { ctrlKey: true });
  expect(sel(el)).toEqual(['e1', 'e2']);
  await press(el, 'e1', 'ArrowRight');
  await press(el, 'e1', 'ArrowLeft');
  expect(sel(el)).toEqual(['e1', 'e2']);
  const ev = await press(el, 'e1', 'a', { ctrlKey: true });
  expect(ev.defaultPrevented).toBe(true);
  expect(sel(el)).toHaveLength(11);
  const single = await make(
    { ...open, selectionMode: 'single', selectOnFocus: true },
    org(),
  );
  treeRow(single, 'o2')!.dispatchEvent(
    new FocusEvent('focusin', { bubbles: true, composed: true }),
  );
  expect(sel(single)).toEqual(['o2']);
});

test('TREE-A05-F04 keeps checkboxes in step with the selection', async () => {
  const el = await make(
    {
      ...open,
      selectionMode: 'multiple',
      checkboxSelection: true,
      checkboxOnly: true,
      cascadeMode: 'independent',
    },
    org(),
  );
  await click(el, 'r1');
  expect(sel(el)).toEqual([]);
  await cb(el, 'r1');
  expect(sel(el)).toEqual(['r1']);
  expect(box(el, 'r1').getAttribute('aria-checked')).toBe('true');
  expect(box(el, 'r2').getAttribute('aria-checked')).toBe('false');
  expect(box(el, 'e2').getAttribute('aria-label')).toBe('Select Amy');
  const css = treeGridStyles.map((s) => s.cssText).join('');
  expect(css).toContain('min-inline-size: max(24px');
  el.checkboxOnly = false;
  await click(el, 'r2');
  expect(sel(el)).toEqual(['r2']);
  el.checkboxSelection = false;
  await el.updateComplete;
  expect(box(el, 'r1') ?? null).toBeNull();
  expect(sel(el)).toEqual(['r2']);
});

test('TREE-A05-F05 cascades tri-state checkboxes', async () => {
  const el = await make(
    { ...open, selectionMode: 'multiple', checkboxSelection: true },
    org(),
  );
  const changed = record(el, 'war-selection-changed');
  await cb(el, 'o1');
  expect(sel(el)).toEqual(['e1', 'e2', 'e3', 'o1']);
  expect(changed).toHaveLength(1);
  expect(el.getCheckState('r1')).toBe('indeterminate');
  expect(box(el, 'r1').getAttribute('aria-checked')).toBe('mixed');
  await cb(el, 'e1');
  expect(el.getCheckState('o1')).toBe('indeterminate');
  expect(el.indeterminateKeys().sort()).toEqual(['o1', 'r1']);
  await cb(el, 'o1');
  expect(sel(el)).toEqual(['e1', 'e2', 'e3', 'o1']);
  await cb(el, 'o2');
  expect(el.getCheckState('r1')).toBe('checked');
  await cb(el, 'r1');
  expect(sel(el)).toEqual([]);
  expect(el.getCheckState('e5')).toBe('unchecked');
});

test('TREE-A05-F06 supports independent, down-only and up-only cascades', async () => {
  const ind = await make(
    {
      ...open,
      selectionMode: 'multiple',
      checkboxSelection: true,
      cascadeMode: 'independent',
    },
    org(),
  );
  await cb(ind, 'o1');
  expect(sel(ind)).toEqual(['o1']);
  expect(ind.indeterminateKeys()).toEqual([]);
  const down = await make(
    {
      ...open,
      selectionMode: 'multiple',
      checkboxSelection: true,
      cascadeDirection: 'down',
    },
    org(),
  );
  await cb(down, 'o1');
  expect(sel(down)).toEqual(['e1', 'e2', 'e3', 'o1']);
  await cb(down, 'e1');
  expect(down.getCheckState('o1')).toBe('checked');
  const up = await make(
    {
      ...open,
      selectionMode: 'multiple',
      checkboxSelection: true,
      cascadeDirection: 'up',
    },
    org(),
  );
  await cb(up, 'e4');
  await cb(up, 'e5');
  expect(up.getCheckState('o2')).toBe('checked');
  await cb(up, 'o3');
  expect(up.getCheckState('e6')).toBe('unchecked');
  // Runtime mode switch with recompute emits one change.
  const changed = record(up, 'war-selection-changed');
  up.setCascadeMode('cascade', { direction: 'both', onChange: 'recompute' });
  await up.updateComplete;
  expect(changed.length).toBeLessThanOrEqual(1);
  expect(up.cascadeMode).toBe('cascade');
});

test('TREE-A05-F07 selects all rows in a scope from the header', async () => {
  const el = await make(
    {
      ...open,
      selectionMode: 'multiple',
      checkboxSelection: true,
      selectAllCheckbox: true,
      cascadeMode: 'independent',
    },
    org(),
  );
  const head = () =>
    el.shadowRoot!.querySelector<HTMLElement>('[data-select-all]')!;
  expect(head().getAttribute('aria-checked')).toBe('false');
  await cb(el, 'r1');
  expect(head().getAttribute('aria-checked')).toBe('mixed');
  head().click();
  await el.updateComplete;
  expect(sel(el)).toHaveLength(11);
  expect(head().getAttribute('aria-checked')).toBe('true');
  head().click();
  await el.updateComplete;
  expect(sel(el)).toEqual([]);
  // Filtered scope leaves other rows alone.
  await cb(el, 'r2');
  el.setFilterModel({
    columns: { name: { operator: 'contains', value: 'Office' } },
  });
  await el.updateComplete;
  el.selectAllScope = 'filtered';
  expect(el.selectAll({ scope: 'filtered' })).toBe(true);
  expect(sel(el)).toEqual(['o1', 'o2', 'o3', 'r2']);
  expect(el.deselectAll({ scope: 'filtered' })).toBe(true);
  expect(sel(el)).toEqual(['r2']);
});

test('TREE-A05-F08 never selects locked rows', async () => {
  const el = await make(
    {
      ...open,
      selectionMode: 'multiple',
      checkboxSelection: true,
      isRowSelectable: (n: { id: string }) => n.id !== 'e2',
      disabledSelectionReason: () => 'locked',
    },
    org(),
  );
  await click(el, 'e2');
  expect(sel(el)).toEqual([]);
  expect(box(el, 'e2').getAttribute('aria-disabled')).toBe('true');
  expect(box(el, 'e2').title).toBe('locked');
  const r = el.selectRows(['e2', 'e1']);
  expect(r.skipped).toEqual(['e2']);
  expect(el.getSelectedKeys()).toEqual(['e1']);
  expect(el.selectRows(['e2'], { force: true }).changed).toBe(true);
  el.clearSelection();
  await cb(el, 'o1');
  expect(sel(el)).toEqual(['e1', 'e3', 'o1']);
  expect(el.getCheckState('o1')).toBe('checked');
  el.selectAll();
  expect(sel(el)).not.toContain('e2');
  el.clearSelection();
  await click(el, 'e1');
  await click(el, 'e3', { shiftKey: true });
  expect(sel(el)).toEqual(['e1', 'e3', 'o1']);
  el.selectRows(['e1']);
  el.isRowSelectable = (n: { id: string }) => n.id !== 'e1';
  await el.updateComplete;
  expect(el.getSelectedKeys()).not.toContain('e1');
});

test('TREE-A05-F09 selects cells', async () => {
  const el = await make(
    {
      ...open,
      selectionMode: 'multiple',
      selectionUnit: 'cell',
      cellSelectionMode: 'multiple',
    },
    org(),
  );
  const cell = (id: string, f: string) =>
    treeRow(el, id)!.querySelector<HTMLElement>(`.cell[data-field="${f}"]`)!;
  const cclick = async (id: string, f: string, init: MouseEventInit = {}) => {
    cell(id, f).dispatchEvent(
      new MouseEvent('click', { bubbles: true, composed: true, ...init }),
    );
    await el.updateComplete;
  };
  const changed = record(el, 'war-cell-selection-changed');
  await cclick('e1', 'amount');
  await cclick('e2', 'name', { ctrlKey: true });
  expect(el.getSelectedCells()).toEqual([
    { rowKey: 'e1', columnId: 'amount' },
    { rowKey: 'e2', columnId: 'name' },
  ]);
  expect(cell('e1', 'amount').getAttribute('aria-selected')).toBe('true');
  expect(treeRow(el, 'e1')!.hasAttribute('aria-selected')).toBe(false);
  await cclick('e2', 'name', { ctrlKey: true });
  expect(el.getSelectedCells()).toHaveLength(1);
  expect(changed.length).toBe(3);
  el.setColumnVisible('amount', false);
  await el.updateComplete;
  expect(el.getSelectedCells()).toEqual([]);
  el.setColumnVisible('amount', true);
  await el.updateComplete;
  await cclick('e1', 'amount');
  const rowChanged = record(el, 'war-cell-selection-changed');
  el.selectionUnit = 'row';
  await el.updateComplete;
  expect(rowChanged).toHaveLength(1);
  expect(el.getSelectedCells()).toEqual([]);
});

test('TREE-A05-F10 selects rectangular ranges', async () => {
  const el = await make(
    {
      ...open,
      selectionMode: 'multiple',
      selectionUnit: 'range',
      multiRange: true,
    },
    org(),
  );
  const cell = (id: string, f: string) =>
    treeRow(el, id)!.querySelector<HTMLElement>(`.cell[data-field="${f}"]`)!;
  el.addRange({
    start: { rowKey: 'e1', columnId: 'name' },
    end: { rowKey: 'e3', columnId: 'amount' },
  });
  await el.updateComplete;
  expect(cell('e2', 'amount').getAttribute('aria-selected')).toBe('true');
  expect(cell('e4', 'amount').getAttribute('aria-selected')).toBe('false');
  expect(el.getSelectedRanges()).toHaveLength(1);
  // Shift+Arrow extends from the fixed anchor.
  cell('e3', 'amount').dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'ArrowDown',
      shiftKey: true,
      bubbles: true,
      composed: true,
    }),
  );
  await el.updateComplete;
  expect(el.getSelectedRanges()[0]).toEqual({
    start: { rowKey: 'e1', columnId: 'name' },
    end: { rowKey: 'o2', columnId: 'amount' },
  });
  // Drag with ctrl adds a disjoint range.
  const mouse = (t: string, init: MouseEventInit = {}) =>
    new MouseEvent(t, { bubbles: true, composed: true, ...init });
  cell('e6', 'name').dispatchEvent(mouse('mousedown', { ctrlKey: true }));
  cell('e6', 'amount').dispatchEvent(mouse('mouseover'));
  cell('e6', 'amount').dispatchEvent(mouse('mouseup'));
  await el.updateComplete;
  const ranges = el.getSelectedRanges();
  expect(ranges).toHaveLength(2);
  expect(ranges[1]!.end).toEqual({ rowKey: 'e6', columnId: 'amount' });
  el.clearRanges();
  expect(el.getSelectedRanges()).toEqual([]);
});

test('TREE-A05-F11 offers a programmatic selection API', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  void warn;
  const el = await make(
    { ...open, selectionMode: 'multiple', checkboxSelection: true },
    org(),
  );
  const changed = record(el, 'war-selection-changed');
  expect(el.selectRows(['e1', 'nope'])).toMatchObject({
    changed: true,
    unknown: ['nope'],
  });
  expect(el.selectRows(['e1']).changed).toBe(false);
  expect(el.isRowSelected('e1')).toBe(true);
  expect(el.toggleRowSelection('e1').changed).toBe(true);
  const n = changed.length;
  el.setSelection(['e4', 'e5']);
  expect(changed).toHaveLength(n + 1);
  expect(el.getSelectedKeys().sort()).toEqual(['e4', 'e5', 'o2']);
  el.deselectRows(['o2']);
  expect(el.getSelectedKeys()).toEqual([]);
  expect(el.selectRows(['o1'], { cascade: false }).changed).toBe(true);
  expect(el.getCheckState('e1')).toBe('unchecked');
  el.clearSelection();
  el.selectSubtree('o2');
  expect(el.getSelectedKeys().sort()).toEqual(['e4', 'e5', 'o2']);
  el.collapseAll();
  await el.updateComplete;
  el.selectRows(['e6'], { expandToReveal: true });
  await el.updateComplete;
  expect(treeKeys(el)).toContain('e6');
  // Controlled mode: selectedRowKeys wins until the host changes it.
  el.selectedRowKeys = ['e1'];
  await el.updateComplete;
  expect(el.getSelectedKeys()).toEqual(['e1']);
});

test('TREE-A05-F12 emits cancelable selection events', async () => {
  const el = await make({ ...open, selectionMode: 'multiple' }, org());
  const changing = record(el, 'war-selection-changing');
  const changed = record(el, 'war-selection-changed');
  await click(el, 'e1');
  expect(changing).toHaveLength(1);
  expect(changed).toHaveLength(1);
  expect(d(changed[0]!).source).toBe('click');
  await click(el, 'e1', { ctrlKey: true });
  expect(d(changed[1]!).removed).toEqual(['e1']);
  expect(d(changed[1]!).added).toEqual([]);
  el.addEventListener('war-selection-changing', (e) => e.preventDefault());
  await click(el, 'e2');
  expect(sel(el)).toEqual([]);
  expect(changed).toHaveLength(2);
  const b = await make(
    { ...open, selectionMode: 'multiple', maxSelection: 2 },
    org(),
  );
  const limit = record(b, 'war-selection-limit');
  await click(b, 'e1');
  await click(b, 'e2', { ctrlKey: true });
  await click(b, 'e3', { ctrlKey: true });
  expect(sel(b)).toEqual(['e1', 'e2']);
  expect(limit).toHaveLength(1);
  // An async confirmation decides later.
  const c = await make(
    {
      ...open,
      selectionMode: 'multiple',
      beforeSelectionChange: () => Promise.resolve(false),
    },
    org(),
  );
  await click(c, 'e1');
  await treeDelay(5);
  expect(sel(c)).toEqual([]);
  c.beforeSelectionChange = () => Promise.resolve(true);
  await click(c, 'e1');
  await treeDelay(5);
  expect(sel(c)).toEqual(['e1']);
});

test('TREE-A05-F13 summarizes the selected rows', async () => {
  const el = await make(
    {
      ...open,
      selectionMode: 'multiple',
      selectionSummary: true,
      summaryColumns: ['amount'],
      cascadeMode: 'independent',
    },
    org(),
  );
  const events = record(el, 'war-selection-summary-changed');
  el.selectRows(['r1', 'e1', 'e2']);
  await el.updateComplete;
  expect(events).toHaveLength(1);
  const all = el.getSelectionSummary({ countMode: 'all' });
  expect(all.columns['amount']).toMatchObject({
    sum: 50,
    count: 3,
    min: 10,
    max: 30,
  });
  expect(
    el.getSelectionSummary({ countMode: 'leaves' }).columns['amount']!['sum'],
  ).toBe(40);
  const top = el.getSelectionSummary({ countMode: 'topmost' });
  expect(top.columns['amount']!['sum']).toBe(10);
  expect(
    el.shadowRoot!.querySelector('[data-sel-summary]')!.textContent,
  ).toMatch(/Selected:\s*3/);
  el.applyTransaction({ update: [{ id: 'e1', name: 'Zed', amount: null }] });
  expect(el.getSelectionSummary().columns['amount']).toMatchObject({
    count: 2,
    skipped: 1,
  });
});

test('TREE-A05-F14 keeps the selection through filtering', async () => {
  const el = await make(
    { ...open, selectionMode: 'multiple', cascadeMode: 'independent' },
    org(),
  );
  el.selectRows(['e1', 'e5', 'e6']);
  el.setFilterModel({
    columns: { name: { operator: 'contains', value: 'Dan' } },
  });
  await el.updateComplete;
  expect(sel(el)).toEqual(['e1', 'e5', 'e6']);
  expect(el.getSelectedKeys({ includeHidden: false })).toEqual(['e5']);
  expect(el.selection.getSelectionCounts()).toEqual({ selected: 3, hidden: 2 });
  el.clearFilters();
  await el.updateComplete;
  expect(sel(el)).toEqual(['e1', 'e5', 'e6']);
  el.selectionFilterPolicy = 'clearHidden';
  const changed = record(el, 'war-selection-changed');
  el.setFilterModel({
    columns: { name: { operator: 'contains', value: 'Dan' } },
  });
  await el.updateComplete;
  expect(changed).toHaveLength(1);
  expect(d(changed[0]!).source).toBe('filter-reconcile');
  expect(sel(el)).toEqual(['e5']);
  const p = await make(
    {
      ...open,
      selectionMode: 'multiple',
      checkboxSelection: true,
      parentStateFromVisible: true,
    },
    org(),
  );
  p.selectRows(['e4', 'e5']);
  p.setFilterModel({ columns: { name: { operator: 'equals', value: 'Dan' } } });
  await p.updateComplete;
  expect(p.getCheckState('o2')).toBe('checked');
});

test('TREE-A05-F15 keeps the selection across pages', async () => {
  const roots = Array.from({ length: 50 }, (_, i) => ({
    id: `n${i}`,
    name: `Node ${i}`,
    amount: i,
  }));
  const el = await make(
    {
      columns: cols,
      selectionMode: 'multiple',
      selectionSummary: true,
      pagination: true,
      pageSize: 10,
      checkboxSelection: true,
      selectAllCheckbox: true,
    },
    roots,
  );
  expect(treeKeys(el)).toHaveLength(10);
  el.selectRows(['n1']);
  el.goToPage(2);
  await el.updateComplete;
  expect(treeKeys(el)[0]).toBe('n20');
  expect(el.getSelectedKeys()).toEqual(['n1']);
  el.pageSize = 25;
  await el.updateComplete;
  expect(el.getSelectedKeys()).toEqual(['n1']);
  el.page = 0;
  await el.updateComplete;
  el.selectAll({ scope: 'currentPage' });
  expect(el.getSelectedKeys()).toHaveLength(25);
  el.selectAll({ scope: 'all' });
  expect(el.getSelectionModel()).toMatchObject({ all: true, excludedKeys: [] });
  el.deselectRows(['n3']);
  await el.updateComplete;
  expect(el.getSelectionModel().excludedKeys).toEqual(['n3']);
  expect(el.selection.getSelectionCounts().selected).toBe(49);
  expect(
    el.shadowRoot!.querySelector('[data-sel-summary]')!.textContent,
  ).toMatch(/Selected:\s*49/);
  const pages = record(el, 'war-page-changed');
  el.shadowRoot!.querySelector<HTMLElement>('[data-page-next]')!.click();
  await el.updateComplete;
  expect(pages).toHaveLength(1);
});

test('TREE-A05-F16 selects lazy branches as intent', async () => {
  let fail = false;
  const loadChildren = (node: { id: string }) =>
    fail
      ? Promise.reject(new Error('down'))
      : Promise.resolve({
          rows: [
            { id: `${node.id}-a`, name: 'A' },
            { id: `${node.id}-b`, name: 'B' },
          ],
        });
  const el = await make(
    {
      columns: [{ field: 'name' }],
      selectionMode: 'multiple',
      checkboxSelection: true,
      loadChildren,
      hasChildrenField: 'kids',
    },
    [{ id: 'r', name: 'Root', kids: true }],
  );
  await cb(el, 'r');
  expect(el.getCheckState('r')).toBe('checked');
  expect(el.getSelectionModel()).toMatchObject({
    includedKeys: ['r'],
    excludedKeys: [],
  });
  void el.expandRow('r');
  await treeDelay(10);
  await el.updateComplete;
  expect(el.getCheckState('r-a')).toBe('checked');
  await cb(el, 'r-a');
  expect(el.getCheckState('r')).toBe('indeterminate');
  expect(el.getSelectionModel().excludedKeys).toEqual(['r-a']);
  expect((await el.resolveSelection()).sort()).toEqual(['r-b']);
  fail = true;
  await el.retryChildren('r').catch(() => undefined);
  expect(el.getSelectionModel().includedKeys).toEqual(['r']);
});

test('TREE-A05-F17 keeps the selection through data changes', async () => {
  const el = await make(
    {
      ...open,
      selectionMode: 'multiple',
      checkboxSelection: true,
      getRowId: (r: { id: string }) => r.id,
    },
    org(),
  );
  el.selectRows(['e1', 'e4', 'e6'], { cascade: false });
  el.setSortModel?.([{ colId: 'name', sort: 'asc' }]);
  el.sortable = true;
  await el.updateComplete;
  expect(sel(el)).toEqual(['e1', 'e4', 'e6', 'o3', 'r2']);
  el.applyTransaction({ move: [{ id: 'e4', newParentId: 'o1' }] });
  await el.updateComplete;
  expect(el.getCheckState('o2')).not.toBe('checked');
  const changed = record(el, 'war-selection-changed');
  el.applyTransaction({ remove: [{ id: 'e6' }] });
  await el.updateComplete;
  expect(changed).toHaveLength(1);
  expect(d(changed[0]!).removed).toEqual(['e6']);
  expect(sel(el)).toEqual(['e1', 'e4']);
  // Without a row id a dev warning is shown.
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const plain = await make({ columns: cols, selectionMode: 'single' }, [
    { name: 'x' },
  ]);
  await click(plain, plain.getRows()[0]!.key);
  expect(warn).toHaveBeenCalled();
});

test('TREE-A05-F18 shows indicators and a selected-only view', async () => {
  const el = await make(
    {
      columns: cols,
      selectionMode: 'multiple',
      cascadeMode: 'independent',
      selectedDescendantIndicator: 'badge',
    },
    org(),
  );
  el.selectRows(['e1', 'e2', 'e6']);
  await el.updateComplete;
  expect(treeRow(el, 'r1')!.querySelector('.sel-count')!.textContent).toBe(
    '2 selected',
  );
  expect(el.getSelectedDescendantCount('r1')).toBe(2);
  void el.expandRow('r1');
  await el.updateComplete;
  expect(treeRow(el, 'r1')!.querySelector('.sel-count')).toBeNull();
  const before = sel(el);
  el.showSelectedOnly = true;
  await el.updateComplete;
  expect(sel(el)).toEqual(before);
  expect(treeKeys(el)).toEqual(['r1', 'o1', 'r2']);
  el.expandToSelection();
  await el.updateComplete;
  expect(treeKeys(el)).toEqual(['r1', 'o1', 'e1', 'e2', 'r2', 'o3', 'e6']);
  el.deselectRows(['e6']);
  await el.updateComplete;
  expect(treeKeys(el)).not.toContain('e6');
});

test('TREE-A05-F19 saves and restores the selection', async () => {
  const el = await make(
    { ...open, selectionMode: 'multiple', checkboxSelection: true },
    org(),
  );
  el.selectRows(['o1']);
  await cb(el, 'e1');
  const state = el.getSelectionState();
  expect(state.version).toBe(1);
  expect(JSON.stringify(state)).not.toContain('Zed');
  const fresh = await make(
    { ...open, selectionMode: 'multiple', checkboxSelection: true },
    org(),
  );
  const changed = record(fresh, 'war-selection-changed');
  const restored = record(fresh, 'war-selection-state-restored');
  expect(
    fresh.setSelectionState(JSON.parse(JSON.stringify(state))),
  ).toMatchObject({ ok: true });
  expect(fresh.getSelectionState()).toEqual(state);
  expect(changed).toHaveLength(1);
  expect(d(changed[0]!).source).toBe('restore');
  expect(restored).toHaveLength(1);
  const res = fresh.setSelectionState({ version: 0, keys: ['e5', 'gone'] });
  expect(res.unknown).toEqual(['gone']);
  expect(fresh.getSelectionState().included).toEqual(['e5']);
  expect(fresh.setSelectionState({ version: 9 }).ok).toBe(false);
});

test('TREE-A05-F20 announces selections once and sets aria states', async () => {
  const el = await make(
    {
      ...open,
      selectionMode: 'multiple',
      checkboxSelection: true,
      announceSelection: true,
      announcementDebounceMs: 10,
    },
    org(),
  );
  const live = el.shadowRoot!.querySelector('[data-sel-live]')!;
  let writes = 0;
  new MutationObserver(() => writes++).observe(live, {
    childList: true,
    characterData: true,
    subtree: true,
  });
  await cb(el, 'o1');
  await cb(el, 'o2');
  await treeDelay(40);
  await el.updateComplete;
  await treeDelay(0);
  expect(writes).toBe(1);
  expect(live.textContent).toContain('8 selected');
  expect(treeRow(el, 'r1')!.getAttribute('aria-selected')).toBe('true');
  expect(box(el, 'r2').getAttribute('aria-checked')).toBe('false');
  el.selectionMessages = { summary: '{count} ausgewaehlt' };
  await cb(el, 'r2');
  await treeDelay(40);
  await el.updateComplete;
  expect(live.textContent).toContain('ausgewaehlt');
  el.selectRows(['e1'], { source: 'api' });
  await treeDelay(40);
  expect(live.textContent).toContain('ausgewaehlt');
  expect(el.selection.announcement).toContain('ausgewaehlt');
});

test('TREE-A05-F21 selects large trees without enumerating them', async () => {
  const wide = Array.from({ length: 100 }, (_, i) => ({
    id: `p${i}`,
    name: `P${i}`,
    amount: i,
    children: Array.from({ length: 999 }, (_, j) => ({
      id: `p${i}-${j}`,
      name: `C${j}`,
      amount: j,
    })),
  }));
  const el = await make(
    {
      columns: cols,
      selectionMode: 'multiple',
      checkboxSelection: true,
      selectionSummary: true,
    },
    wide,
  );
  let t = performance.now();
  el.selectRows(['p0']);
  expect(performance.now() - t).toBeLessThan(50);
  expect(el.getSelectionModel().includedKeys).toEqual(['p0']);
  t = performance.now();
  el.selectAll();
  expect(performance.now() - t).toBeLessThan(100);
  expect(el.getSelectionModel()).toMatchObject({ all: true });
  expect(el.getSelectionModel().includedKeys).toEqual([]);
  t = performance.now();
  el.clearSelection();
  expect(performance.now() - t).toBeLessThan(100);
  expect(el.getCheckState('p5-5')).toBe('unchecked');
  el.selectAll();
  el.deselectRows(['p7-7']);
  expect(el.getSelectionModel().excludedKeys).toEqual(['p7-7']);
  expect(el.selection.lastMs).toBeGreaterThanOrEqual(0);
});
