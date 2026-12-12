import { afterEach, expect, test, vi } from 'vitest';
import {
  make,
  q,
  qa,
  record,
  rowLabels,
  sales,
  key,
} from './pivot-grid-test-kit.js';
import type { WarPivotGrid } from './war-pivot-grid.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const two = {
  rows: ['region', 'category'],
  columns: [],
  values: [{ field: 'revenue', aggregate: 'sum' }],
};
const total = (field = 'revenue', pick: (r: unknown) => boolean = () => true) =>
  sales()
    .filter(pick)
    .reduce((a, r) => a + (r[field] as number), 0);
const bodyRows = (el: Element) => qa(el, 'tbody tr');
const headRows = (el: Element) => qa(el, 'thead tr');
const txt = (t: Element | undefined) =>
  t?.textContent?.replace(/[+−]/g, '').trim();
const click = async (el: WarPivotGrid, node: Element | null) => {
  node?.dispatchEvent(
    new MouseEvent('click', { bubbles: true, composed: true }),
  );
  await el.updateComplete;
};

test('PIVO-A04-F01 N row fields render N header levels and parents aggregate children', async () => {
  const el = await make(two);
  const tree = el.getRowHeaderTree();
  const depthOf = (n: { children: unknown[] }): number =>
    1 +
    Math.max(
      0,
      ...(n.children as { children: unknown[] }[]).map((c) => depthOf(c)),
    );
  expect(Math.max(...tree.map(depthOf))).toBe(2);
  expect(rowLabels(el)[0]).toBe('East');
  expect(rowLabels(el)[1]).toBe('Books');
  const parent = el.getCellValue(['North'], []);
  const kids = ['Books', 'Games', 'Toys']
    .map((c) => el.getCellValue(['North', c], []) as number | undefined)
    .reduce((a, b) => a + (b ?? 0), 0);
  expect(parent).toBe(kids);
  el.rows = ['category', 'region'];
  await el.updateComplete;
  expect(rowLabels(el)[0]).toBe('Books');
});

test('PIVO-A04-F02 column headers nest, spans match leaves and the tree is visible-only', async () => {
  const el = await make({
    rows: ['region'],
    columns: ['category', 'region'],
    values: [
      { field: 'revenue', aggregate: 'sum' },
      { field: 'units', aggregate: 'sum' },
    ],
  });
  expect(headRows(el)).toHaveLength(3);
  const top = qa<HTMLTableCellElement>(el, 'thead tr:first-child th').filter(
    (t) => !t.classList.contains('corner'),
  );
  const leafCount = (t: HTMLTableCellElement) => Number(t.colSpan);
  expect(leafCount(top[0] as HTMLTableCellElement)).toBeGreaterThan(1);
  const cols = el.getColumnHeaderTree();
  expect(cols.map((c) => c.label)).toEqual(['Books', 'Games', 'Toys']);
  el.collapseMember(['Books'], 'columns');
  await el.updateComplete;
  expect(el.getColumnHeaderTree()[0]?.children).toHaveLength(0);
});

test('PIVO-A04-F03 member toggles, cancelable event, leaf has no toggle', async () => {
  const el = await make(two);
  const events = record(el, 'war-member-expand-change');
  expect(el.isMemberExpanded('rows', ['North'])).toBe(true);
  const toggle = q(el, 'tbody [data-toggle="rows"]');
  await click(el, toggle);
  expect(events).toHaveLength(1);
  expect(events[0]?.detail).toMatchObject({
    axis: 'rows',
    path: ['East'],
    expanded: false,
  });
  expect(el.isMemberExpanded('rows', ['East'])).toBe(false);
  expect(rowLabels(el)).not.toContain('East / Books');
  // a collapsed member shows its subtree aggregate
  expect(el.getCellValue(['East'], [])).toBe(
    total('revenue', (r) => (r as { region: string }).region === 'East'),
  );
  el.addEventListener('war-member-expand-change', (e) => e.preventDefault());
  await click(el, q(el, 'tbody [data-toggle="rows"]'));
  expect(el.isMemberExpanded('rows', ['East'])).toBe(false);
  el.toggleMember('rows', ['East']);
  expect(el.isMemberExpanded('rows', ['East'])).toBe(true);
  await el.updateComplete;
  const leafRow = bodyRows(el).find(
    (r) => r.querySelector('th')?.textContent?.trim() === 'Books',
  );
  expect(leafRow?.querySelector('[data-toggle]')).toBeNull();
  el.collapseMember('rows', ['North']);
  expect(el.isMemberExpanded('rows', ['North'])).toBe(false);
});

test('PIVO-A04-F04 level operations fire one event and offer a context menu', async () => {
  const el = await make({
    rows: ['region', 'category', 'customerId'],
    columns: [],
    values: [{ field: 'revenue', aggregate: 'sum' }],
  });
  const events = record(el, 'war-level-expand-change');
  el.collapseLevel('rows', 1);
  await el.updateComplete;
  expect(events).toHaveLength(1);
  expect(el.isMemberExpanded('rows', ['North', 'Books'])).toBe(false);
  expect(el.isMemberExpanded('rows', ['North'])).toBe(true);
  el.collapseLevel('rows', 0);
  el.expandLevel('rows', 1);
  expect(el.isMemberExpanded('rows', ['North'])).toBe(false);
  expect(el.isMemberExpanded('rows', ['North', 'Books'])).toBe(true);
  expect(events).toHaveLength(3);
  await el.updateComplete;
  const th = q(el, 'tbody th[role="rowheader"]');
  th?.dispatchEvent(
    new MouseEvent('contextmenu', {
      bubbles: true,
      composed: true,
      cancelable: true,
    }),
  );
  await el.updateComplete;
  const items = qa(el, '[data-menu="level"] [role="menuitem"]').map((b) =>
    b.textContent?.trim(),
  );
  expect(items).toEqual(['Expand level', 'Collapse level']);
  await click(el, q(el, '[data-action="expand-level"]'));
  expect(q(el, '[data-menu="level"]')).toBeNull();
  expect(events).toHaveLength(4);
});

test('PIVO-A04-F05 expand all, collapse all and the initial depth', async () => {
  const el = await make({ ...two, columns: ['category'] });
  const events = record(el, 'war-expand-all-change');
  el.collapseAll('rows');
  await el.updateComplete;
  expect(rowLabels(el).filter((l) => l !== 'Grand Total')).toEqual([
    'East',
    'North',
    'South',
    'West',
  ]);
  expect(el.isMemberExpanded('columns', ['Books'])).toBe(true);
  el.collapseAll();
  expect(el.isMemberExpanded('columns', ['Books'])).toBe(false);
  el.expandAll();
  await el.updateComplete;
  expect(el.isMemberExpanded('rows', ['East'])).toBe(true);
  expect(el.isMemberExpanded('columns', ['Books'])).toBe(true);
  expect(events.map((e) => (e.detail as { axis: string }).axis)).toEqual([
    'rows',
    'both',
    'both',
  ]);
  const flat = await make({ ...two, initialExpandDepth: 0 });
  expect(flat.isMemberExpanded('rows', ['East'])).toBe(false);
  expect(rowLabels(flat)).toHaveLength(5);
});

test('PIVO-A04-F06 compact form: one column, indent per depth, kept across indent change', async () => {
  const el = await make({ ...two, compactIndent: 20 });
  expect(qa(el, 'thead th.corner')).toHaveLength(1);
  expect(q(el, 'thead th.corner')?.textContent?.trim()).toBe(
    'region / category',
  );
  const first = bodyRows(el)[0] as Element;
  expect(first.querySelectorAll('th')).toHaveLength(1);
  const depth = (r: Element) =>
    Number(r.querySelector('th')?.getAttribute('data-depth'));
  expect(depth(bodyRows(el)[1] as Element)).toBe(1);
  expect(el.style.getPropertyValue('--war-pivot-indent')).toBe('20px');
  el.collapseMember(['East']);
  el.compactIndent = 32;
  el.compactHeaderCaption = 'Where';
  await el.updateComplete;
  expect(el.style.getPropertyValue('--war-pivot-indent')).toBe('32px');
  expect(el.isMemberExpanded('rows', ['East'])).toBe(false);
  expect(q(el, 'thead th.corner')?.textContent?.trim()).toBe('Where');
  el.setAttribute('dir', 'rtl');
  expect(q(el, 'tbody th .label')).not.toBeNull();
});

test('PIVO-A04-F07 outline form: a column per field, parents on their own row', async () => {
  const el = await make({
    ...two,
    layoutForm: 'outline',
    fieldHeaderCaptions: { region: 'Area' },
  });
  const corner = qa(el, 'thead th.corner').map((t) => t.textContent?.trim());
  expect(corner).toEqual(['Area', 'category']);
  const rows = bodyRows(el);
  expect(rows[0]?.querySelectorAll('th[role="rowheader"]')).toHaveLength(2);
  const cells = (r: Element) =>
    [...r.querySelectorAll('th[role="rowheader"]')].map((t) => txt(t));
  expect(cells(rows[0] as Element)).toEqual(['East', '']);
  expect(cells(rows[1] as Element)).toEqual(['', 'Books']);
});

test('PIVO-A04-F08 tabular form: parent label with first child, merged rowspans', async () => {
  const el = await make({
    ...two,
    layoutForm: 'tabular',
    rowSubtotals: 'none',
    mergeRepeatedHeaderCells: true,
  });
  const rows = bodyRows(el);
  const first = [
    ...(rows[0] as Element).querySelectorAll<HTMLTableCellElement>('th'),
  ];
  expect(first.map((t) => txt(t))).toEqual(['East', 'Books']);
  expect(first[0]?.rowSpan).toBe(3);
  expect(rows[1]?.querySelectorAll('th')).toHaveLength(1);
  expect(rows).toHaveLength(12 + 1);
});

test('PIVO-A04-F09 repeat item labels fills every header cell and loses to nothing in compact', async () => {
  const el = await make({
    ...two,
    layoutForm: 'tabular',
    rowSubtotals: 'none',
    repeatItemLabels: true,
    mergeRepeatedHeaderCells: true,
  });
  const empty = qa(el, 'tbody th[role="rowheader"]').filter(
    (t) => !t.textContent?.trim(),
  );
  expect(empty).toHaveLength(0);
  expect(qa(el, 'tbody th[rowspan]')).toHaveLength(0);
  const outline = await make({
    ...two,
    layoutForm: 'outline',
    repeatItemLabels: true,
  });
  for (const r of bodyRows(outline)) {
    const cs = [...r.querySelectorAll('th[role="rowheader"]')].map((t) =>
      txt(t),
    );
    const last = cs.map((c) => !!c).lastIndexOf(true);
    expect(cs.slice(0, last + 1).every((c) => c)).toBe(true);
  }
  const compact = await make({ ...two, repeatItemLabels: true });
  expect(rowLabels(compact)[0]).toBe('East');
  expect(rowLabels(compact)[1]).toBe('Books');
});

test('PIVO-A04-F10 subtotal placement top, bottom, none and per-field override', async () => {
  const bottom = await make({ ...two, rowSubtotals: 'bottom' });
  const labels = rowLabels(bottom);
  expect(labels.slice(0, 5)).toEqual([
    'East',
    'Books',
    'Games',
    'Toys',
    'East Total',
  ]);
  const sub = bottom.getCellValue(['East'], []);
  expect(sub).toBe(
    total('revenue', (r) => (r as { region: string }).region === 'East'),
  );
  const none = await make({ ...two, rowSubtotals: 'none' });
  const parentRow = bodyRows(none)[0] as Element;
  expect(parentRow.querySelector('td')?.getAttribute('data-state')).toBe(
    'parent',
  );
  const tab = await make({
    ...two,
    layoutForm: 'tabular',
    rowSubtotals: 'top',
  });
  expect(rowLabels(tab).slice(0, 2)).toEqual(['East Total', 'East']);
  const over = await make({
    ...two,
    layoutForm: 'tabular',
    rowSubtotals: 'top',
    fieldOptions: { region: { subtotals: 'none' } },
  });
  expect(rowLabels(over).some((l) => l.endsWith('Total'))).toBe(true);
  expect(rowLabels(over).some((l) => l === 'East Total')).toBe(false);
});

test('PIVO-A04-F11 grand total placement, pinning and unrounded value', async () => {
  const top = await make({ ...two, rowGrandTotal: 'top', pinGrandTotal: true });
  expect(rowLabels(top)[0]).toBe('Grand Total');
  expect(rowLabels(top).filter((l) => l === 'Grand Total')).toHaveLength(1);
  expect(q(top, 'tr[data-pinned="top"]')).not.toBeNull();
  expect(top.getCellValue([], [])).toBe(total());
  const none = await make({ ...two, rowGrandTotal: 'none' });
  expect(rowLabels(none)).not.toContain('Grand Total');
  const bottom = await make({ ...two, grandTotalLabel: 'All' });
  expect(rowLabels(bottom).at(-1)).toBe('All');
});

test('PIVO-A04-F12 column subtotal and grand total placement', async () => {
  const props = {
    rows: ['region'],
    columns: ['category', 'region'],
    values: [{ field: 'revenue', aggregate: 'sum' }],
  };
  const el = await make(props);
  const heads = (e: Element) =>
    qa(e, 'thead tr:first-child th')
      .filter((t) => !t.classList.contains('corner'))
      .map((t) => t.textContent?.replace(/[+−]/g, '').trim());
  expect(heads(el).at(-1)).toBe('Grand Total');
  expect(heads(el).filter((h) => h === 'Total')).toEqual([]);
  const top = await make({
    ...props,
    columnSubtotals: 'top',
    columnGrandTotal: 'top',
  });
  expect(heads(top)[0]).toBe('Grand Total');
  const none = await make({
    ...props,
    columnSubtotals: 'none',
    columnGrandTotal: 'none',
  });
  expect(heads(none)).not.toContain('Grand Total');
  expect(
    qa(none, 'thead th').some((t) => t.textContent?.trim() === 'Total'),
  ).toBe(false);
  const withTotals = qa(el, 'thead th').filter(
    (t) => t.textContent?.trim() === 'Total',
  );
  expect(withTotals).toHaveLength(3);
  expect(
    withTotals.every((t) => (t as HTMLTableCellElement).rowSpan >= 1),
  ).toBe(true);
});

test('PIVO-A04-F13 empty rows and columns are suppressed without touching totals', async () => {
  const data = [
    { region: 'N', category: 'a', v: 0 },
    { region: 'S', category: 'a', v: 4 },
    { region: 'E', category: 'b', v: null },
    { region: 'E', category: 'a', v: 1 },
  ];
  const props = {
    rows: ['region'],
    columns: ['category'],
    values: [{ field: 'v', aggregate: 'sum' }],
  };
  const all = await make(props, data);
  expect(rowLabels(all)).toContain('N');
  const sup = await make({ ...props, suppressEmptyRows: true }, data);
  expect(rowLabels(sup)).toContain('N');
  const zero = await make(
    {
      ...props,
      suppressEmptyRows: true,
      suppressEmptyColumns: true,
      treatZeroAsEmpty: true,
    },
    data,
  );
  expect(rowLabels(zero)).not.toContain('N');
  expect(zero.getCellValue([], [])).toBe(5);
  const noCols = await make(
    { ...props, suppressEmptyColumns: true, treatZeroAsEmpty: true },
    [
      { region: 'N', category: 'a', v: 1 },
      { region: 'N', category: 'b', v: 0 },
    ],
  );
  const heads = qa(noCols, 'thead th').map((t) => t.textContent?.trim());
  expect(heads).not.toContain('b');
  expect(noCols.getCellValue([], [])).toBe(1);
});

test('PIVO-A04-F14 auto sizing respects bounds, sample, triggers and manual widths', async () => {
  const el = await make({
    ...two,
    columns: ['category'],
    autoSizeColumns: 'both',
    minColumnWidth: 80,
    maxColumnWidth: 200,
  });
  const widths = qa(el, 'colgroup col').map((c) =>
    Number(c.getAttribute('width')),
  );
  expect(widths.length).toBeGreaterThan(2);
  expect(widths.every((w) => w >= 80 && w <= 200)).toBe(true);
  el.setColumnWidth('Books@0', 150);
  el.autoSizeAllColumns();
  expect(el.getColumnWidth('Books@0')).toBeLessThanOrEqual(200);
  el.setColumnWidth('Books@0', 150);
  el.expandAll();
  await el.updateComplete;
  expect(el.getColumnWidth('Books@0')).toBe(150);
  el.autoSizeColumn('Books@0');
  expect(el.getColumnWidth('Books@0')).not.toBe(150);
  const manual = await make({ ...two, autoSizeColumns: 'none' });
  expect(manual.getColumnWidth('Books@0')).toBeUndefined();
  const header = await make({
    ...two,
    columns: ['category'],
    autoSizeColumns: 'header',
    autoSizeOn: ['load'],
  });
  expect(header.getColumnWidth('Games@0')).toBeGreaterThanOrEqual(48);
});

test('PIVO-A04-F15 resize by pointer, keyboard and double click', async () => {
  const el = await make({
    ...two,
    columns: ['category'],
    resizableColumns: true,
    minColumnWidth: 60,
    maxColumnWidth: 300,
  });
  const handle = q(el, '[data-resize="Books@0"]') as HTMLElement;
  expect(handle).not.toBeNull();
  const moves = record(el, 'war-column-resize');
  const ends = record(el, 'war-column-resize-end');
  const ptr = (type: string, x: number) =>
    handle.dispatchEvent(new MouseEvent(type, { bubbles: true, clientX: x }));
  ptr('pointerdown', 100);
  ptr('pointermove', 140);
  ptr('pointermove', 900);
  ptr('pointerup', 900);
  expect(moves.length).toBeGreaterThanOrEqual(2);
  expect(el.getColumnWidth('Books@0')).toBe(300);
  expect(ends).toHaveLength(1);
  expect(ends[0]?.detail).toMatchObject({
    columnKey: 'Books@0',
    oldWidth: 120,
    newWidth: 300,
  });
  await el.updateComplete;
  await key(el, q(el, '[data-resize="Books@0"]'), 'ArrowLeft');
  expect(el.getColumnWidth('Books@0')).toBe(290);
  expect(ends).toHaveLength(2);
  (q(el, '[data-resize="Books@0"]') as HTMLElement).dispatchEvent(
    new MouseEvent('dblclick', { bubbles: true }),
  );
  expect(el.getColumnWidth('Books@0')).not.toBe(290);
  el.setColumnWidth('Books@0', 5);
  expect(el.getColumnWidth('Books@0')).toBe(60);
});

test('PIVO-A04-F16 column headers freeze with a sticky offset', async () => {
  const el = await make({ ...two, stickyOffsetTop: 48 });
  expect(q(el, 'table')?.hasAttribute('data-freeze-head')).toBe(true);
  expect(el.style.getPropertyValue('--war-pivot-sticky-top')).toBe('48px');
  el.freezeColumnHeaders = false;
  await el.updateComplete;
  expect(q(el, 'table')?.hasAttribute('data-freeze-head')).toBe(false);
});

test('PIVO-A04-F17 frozen row header columns are clamped, with a fixed corner', async () => {
  const el = await make({
    ...two,
    layoutForm: 'outline',
    freezeRowHeaders: 5,
    frozenShadow: true,
  });
  const frozen = qa(el, 'tbody tr:first-child th[data-frozen]');
  expect(frozen).toHaveLength(2);
  expect(qa(el, 'thead th.corner[data-frozen]')).toHaveLength(2);
  expect(
    q(el, 'thead th.corner[data-frozen="1"]')?.hasAttribute('data-shadow'),
  ).toBe(true);
  el.freezeRowHeaders = 1;
  await el.updateComplete;
  expect(qa(el, 'tbody tr:first-child th[data-frozen]')).toHaveLength(1);
  expect(el.style.getPropertyValue('--war-pivot-rh-1')).toBe('128px');
  el.freezeRowHeaders = undefined;
  await el.updateComplete;
  expect(qa(el, 'th[data-frozen]')).toHaveLength(0);
});

test('PIVO-A04-F18 wrapped header text is clamped by headerMaxLines', async () => {
  const el = await make({
    ...two,
    wrapHeaderText: true,
    headerMaxLines: 3,
    autoHeaderHeight: true,
  });
  expect(q(el, 'table')?.hasAttribute('data-wrap')).toBe(true);
  expect(el.style.getPropertyValue('--war-pivot-header-lines')).toBe('3');
  expect(q(el, 'thead .htext')).not.toBeNull();
  el.autoHeaderHeight = false;
  el.wrapHeaderText = false;
  await el.updateComplete;
  expect(q(el, 'table')?.hasAttribute('data-wrap')).toBe(false);
  expect(q(el, 'table')?.hasAttribute('data-fixed-header')).toBe(true);
});

test('PIVO-A04-F19 flat view toggles and restores the pivot state', async () => {
  const el = await make({ ...two, columns: ['category'] });
  el.collapseMember(['East']);
  el.layoutForm = 'outline';
  el.setColumnWidth('Books@0', 111);
  await el.updateComplete;
  const events = record(el, 'war-view-mode-change');
  el.toggleViewMode();
  await el.updateComplete;
  expect(events[0]?.detail).toEqual({ previous: 'pivot', current: 'flat' });
  expect(q(el, 'table')?.getAttribute('data-view')).toBe('flat');
  expect(bodyRows(el)).toHaveLength(12);
  expect(qa(el, 'tbody tr[data-flat="grand"]')).toHaveLength(0);
  el.flatIncludeTotals = true;
  await el.updateComplete;
  expect(qa(el, 'tbody tr[data-flat="grand"]')).toHaveLength(1);
  expect(qa(el, 'tbody tr[data-flat="subtotal"]').length).toBe(4);
  el.toggleViewMode();
  await el.updateComplete;
  expect(q(el, 'table')?.getAttribute('data-form')).toBe('outline');
  expect(el.isMemberExpanded('rows', ['East'])).toBe(false);
  expect(el.getColumnWidth('Books@0')).toBe(111);
  expect(events).toHaveLength(2);
});

test('PIVO-A04-F20 per-field forms override the global form and start a new column', async () => {
  const el = await make({
    rows: ['region', 'category', 'customerId'],
    columns: [],
    values: [{ field: 'revenue', aggregate: 'sum' }],
    fieldOptions: {
      region: { layoutForm: 'compact' },
      category: { layoutForm: 'compact' },
      customerId: { layoutForm: 'tabular' },
    },
  });
  expect(qa(el, 'thead th.corner')).toHaveLength(2);
  const mixed = await make({
    rows: ['region', 'category'],
    columns: [],
    values: [{ field: 'revenue', aggregate: 'sum' }],
    fieldOptions: { category: { layoutForm: 'tabular' } },
  });
  expect(qa(mixed, 'thead th.corner')).toHaveLength(2);
  const plain = await make({ ...two, layoutForm: 'tabular' });
  expect(qa(plain, 'thead th.corner')).toHaveLength(2);
  const repeat = await make({
    ...two,
    layoutForm: 'tabular',
    rowSubtotals: 'none',
    fieldOptions: { region: { repeatItemLabels: true } },
  });
  expect(repeat.getRowHeaderTree()).toHaveLength(4);
});

test('PIVO-A04-F21 layout state round-trips, versions are checked and refresh preserves expansion', async () => {
  vi.useFakeTimers();
  const el = await make({ ...two, layoutForm: 'outline' });
  const events = record(el, 'war-layout-state-change');
  el.collapseMember(['East']);
  el.setColumnWidth('rowheader:0', 140);
  await el.updateComplete;
  expect(events).toHaveLength(0);
  vi.advanceTimersByTime(200);
  expect(events).toHaveLength(1);
  const state = el.getLayoutState();
  expect(state.version).toBe(1);
  const before = qa(el, 'tbody tr').length;
  el.setLayoutState(JSON.parse(JSON.stringify(state)));
  await el.updateComplete;
  expect(qa(el, 'tbody tr').length).toBe(before);
  expect(() => el.setLayoutState({ ...state, version: 0 })).toThrow(/version/);
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  el.setLayoutState({ ...state, surprise: 1 });
  expect(warn).toHaveBeenCalled();
  const keep = await make({ ...two, preserveExpandOnRefresh: true });
  keep.collapseMember(['East']);
  keep.data = sales(44);
  await keep.updateComplete;
  expect(keep.isMemberExpanded('rows', ['East'])).toBe(false);
  const drop = await make({ ...two });
  drop.collapseMember(['East']);
  drop.data = sales(44);
  await drop.updateComplete;
  expect(drop.isMemberExpanded('rows', ['East'])).toBe(true);
});
