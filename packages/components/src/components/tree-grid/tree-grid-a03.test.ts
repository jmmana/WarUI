import { afterEach, expect, test, vi } from 'vitest';
import {
  treeDelay,
  treeKeys,
  treeMake as make,
  treeNested,
  treeRecord as record,
  treeRow,
} from './tree-grid-test-kit.js';
import { WarTreeGrid } from './war-tree-grid.js';
import { resetTreeColumnTypes } from './tree-columns.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  resetTreeColumnTypes();
});

const rowsData = () => [
  {
    id: 'a',
    name: 'Alpha',
    qty: 1234.5,
    price: 9.5,
    when: '2026-01-02',
    ok: true,
    children: [
      {
        id: 'a1',
        name: 'Kid',
        qty: 5,
        price: 1,
        when: '2026-02-03',
        ok: false,
      },
    ],
  },
  { id: 'b', name: 'Beta', qty: 7, price: 20, when: '2026-03-04', ok: false },
];
const cell = (el: Element, id: string, field: string) =>
  treeRow(el, id)?.querySelector<HTMLElement>(`.cell[data-field="${field}"]`);
const head = (el: Element, id: string) =>
  el.shadowRoot?.querySelector<HTMLElement>(`.hcell[data-col="${id}"]`);
const ptr = (type: string, x: number, init: MouseEventInit = {}) =>
  new MouseEvent(type, { bubbles: true, composed: true, clientX: x, ...init });

test('TREE-A03-F01 column types align, format and use valueGetter', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const el = await make(
    {
      columns: [
        { field: 'name' },
        { field: 'qty', type: 'number' },
        { field: 'price', type: 'currency' },
        { field: 'when', type: 'date' },
        { field: 'ok', type: 'boolean' },
        {
          id: 'big',
          field: 'qty',
          type: 'number',
          align: 'start',
          valueGetter: (r: unknown) => (r as { qty: number }).qty * 2,
        },
        { field: 'name', id: 'odd', type: 'weird' },
      ],
    },
    rowsData(),
  );
  expect(cell(el, 'a', 'name')?.dataset['align']).toBe('start');
  expect(cell(el, 'a', 'qty')?.dataset['align']).toBe('end');
  expect(cell(el, 'a', 'qty')?.textContent?.trim()).toBe('1,234.5');
  expect(cell(el, 'a', 'price')?.textContent?.trim()).toBe('$9.50');
  expect(cell(el, 'a', 'when')?.textContent?.trim()).toBe('1/2/2026');
  expect(
    cell(el, 'a', 'ok')
      ?.querySelector('[role="img"]')
      ?.getAttribute('aria-label'),
  ).toBe('Yes');
  expect(cell(el, 'a', 'ok')?.textContent).not.toContain('true');
  expect(cell(el, 'a', 'big')?.dataset['align']).toBe('start');
  expect(cell(el, 'a', 'big')?.textContent?.trim()).toBe('2,469');
  await el.updateComplete;
  expect(
    warn.mock.calls.filter((c) => String(c[0]).includes('weird')),
  ).toHaveLength(1);
});

test('TREE-A03-F02 exactly one column draws the tree, by designation or first visible', async () => {
  const cols = [{ field: 'qty' }, { field: 'name', isTreeColumn: true }];
  const el = await make(
    { columns: cols, indentSize: 20, defaultExpandDepth: -1 },
    rowsData(),
  );
  const trees = el.shadowRoot!.querySelectorAll(
    '.row[data-key="a"] .tree-cell',
  );
  expect(trees).toHaveLength(1);
  expect((trees[0] as HTMLElement).dataset['field']).toBe('name');
  expect(cell(el, 'a1', 'name')?.style.getPropertyValue('--_level')).toBe('1');
  expect(cell(el, 'a1', 'name')?.style.getPropertyValue('--_indent')).toBe(
    '20px',
  );
  const first = await make(
    { columns: [{ field: 'qty' }, { field: 'name' }] },
    rowsData(),
  );
  expect(cell(first, 'a', 'qty')?.classList.contains('tree-cell')).toBe(true);
  const lines = await make(
    { connectorLines: true, defaultExpandDepth: -1 },
    rowsData(),
  );
  expect(treeRow(lines, 'a1')?.querySelectorAll('.conn')).toHaveLength(1);
  const css = (
    el.constructor as unknown as { elementStyles: { cssText: string }[] }
  ).elementStyles
    .map((s) => s.cssText)
    .join('');
  expect(css).toContain('text-overflow: ellipsis');
});

test('TREE-A03-F03 fixed, flex and clamped widths share the container', async () => {
  const el = await make(
    {
      layoutWidth: 1000,
      columns: [
        { id: 'f', field: 'name', width: 200 },
        { id: 'x', field: 'qty', flex: 1 },
        { id: 'y', field: 'price', flex: 2, maxWidth: 300 },
        { id: 'z', field: 'when', flex: 1, minWidth: 100 },
      ],
    },
    rowsData(),
  );
  const { widths, scroll } = el.getColumnLayout();
  expect(widths['f']).toBe(200);
  expect(widths['y']).toBe(300);
  expect(widths['x']! + widths['z']!).toBeCloseTo(500, 5);
  expect(widths['x']).toBeCloseTo(250, 5);
  expect(scroll).toBe(false);
  el.layoutWidth = 200;
  await el.updateComplete;
  const small = el.getColumnLayout();
  expect(small.widths['z']).toBeGreaterThanOrEqual(100);
  expect(small.scroll).toBe(true);
  const grid = el.shadowRoot!.querySelector<HTMLElement>('.grid')!;
  expect(grid.style.getPropertyValue('--_cols')).toContain('200px');
  expect(el.colsUi.passes).toBe(0);
});

test('TREE-A03-F04 resizing by drag and keyboard honours the modes and fires once per gesture', async () => {
  const el = await make(
    {
      layoutWidth: 600,
      columns: [
        { field: 'name', width: 200 },
        { field: 'qty', width: 200 },
      ],
    },
    rowsData(),
  );
  const ends = record(el, 'war-column-resize-end');
  const starts = record(el, 'war-column-resize-start');
  const handle = () =>
    el.shadowRoot!.querySelector<HTMLElement>('[data-resize="name"]')!;
  expect(handle().getAttribute('role')).toBe('separator');
  const headEl = el.shadowRoot!.querySelector<HTMLElement>('.head')!;
  handle().dispatchEvent(ptr('pointerdown', 100));
  headEl.dispatchEvent(ptr('pointermove', 130));
  headEl.dispatchEvent(ptr('pointermove', 150));
  headEl.dispatchEvent(ptr('pointerup', 150));
  expect(starts).toHaveLength(1);
  expect(ends).toHaveLength(1);
  expect(ends[0]?.detail).toEqual({ id: 'name', oldWidth: 200, newWidth: 250 });
  expect(el.getColumnLayout().widths['qty']).toBe(200);
  el.resizeMode = 'shift';
  el.setColumnWidth('name', 300);
  expect(el.getColumnLayout().widths['qty']).toBe(150);
  handle().dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'ArrowRight',
      bubbles: true,
      composed: true,
    }),
  );
  expect(el.getColumnLayout().widths['name']).toBe(310);
  handle().dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'ArrowLeft',
      shiftKey: true,
      bubbles: true,
      composed: true,
    }),
  );
  expect(el.getColumnLayout().widths['name']).toBe(309);
  const css = (
    el.constructor as unknown as { elementStyles: { cssText: string }[] }
  ).elementStyles
    .map((s) => s.cssText)
    .join('');
  expect(css).toContain('col-resize');
  expect(css).toMatch(/inline-size: 8px/);
  expect(css).toContain('touch-action: none');
});

test('TREE-A03-F05 auto size fits the content, the tree indent and the header within limits', async () => {
  const el = await make(
    {
      measureText: (t: string) => t.length * 10,
      defaultExpandDepth: -1,
      indentSize: 20,
      columns: [
        { field: 'name', maxWidth: 400 },
        { id: 'q', field: 'qty', type: 'number', maxWidth: 60 },
      ],
    },
    rowsData(),
  );
  const w = el.autoSizeColumn('name');
  expect(w).toBe(90);
  expect(el.autoSizeColumn('q')).toBe(60);
  const sized = record(el, 'war-column-auto-sized');
  head(el, 'name')!
    .querySelector('.resize')!
    .dispatchEvent(
      new MouseEvent('dblclick', { bubbles: true, composed: true }),
    );
  expect(sized).toHaveLength(1);
  el.includeHeaderInAutoSize = false;
  const off = await make(
    {
      measureText: (t: string) => t.length * 10,
      includeHeaderInAutoSize: false,
      columns: [{ field: 'x', header: 'A very long header text' }],
    },
    [{ id: 'r', x: 'ab' }],
  );
  expect(off.autoSizeColumn('x')).toBe(Math.max(40, 2 * 10 + 16 + 24));
  const many = Array.from({ length: 10000 }, (_, i) => ({
    id: `m${i}`,
    name: `Row ${i}`,
  }));
  let measured = 0;
  const big = await make(
    {
      autoSizeStrategy: 'all',
      measureText: (t: string) => {
        measured += 1;
        return t.length;
      },
    },
    many,
  );
  const resized = record(big, 'war-column-auto-sized');
  const reads = vi.spyOn(Element.prototype, 'getBoundingClientRect');
  const columns = Object.keys(await big.autoSizeColumns()).length;
  // Work instead of wall clock: one measurement per cell and header, one
  // resize per column and no layout read per row, on any machine.
  expect(columns).toBeGreaterThan(0);
  expect(measured).toBe(columns * (many.length + 1));
  expect(resized).toHaveLength(columns);
  expect(reads.mock.calls.length).toBeLessThanOrEqual(columns);
  const sample = await make(
    {
      autoSizeStrategy: 'sample',
      autoSizeSampleSize: 1,
      measureText: (t: string) => t.length,
    },
    [
      { id: 'a', name: 'xx' },
      { id: 'b', name: 'x'.repeat(500) },
    ],
  );
  expect(sample.autoSizeColumn('name')).toBeLessThan(100);
});

test('TREE-A03-F06 columns reorder by drag and keyboard, with cancel and a click threshold', async () => {
  const el = await make(
    {
      layoutWidth: 600,
      columns: [
        { field: 'name', width: 100 },
        { field: 'qty', width: 100 },
        { field: 'price', width: 100, lockPosition: true },
      ],
    },
    rowsData(),
  );
  const ends = record(el, 'war-column-reorder-end');
  const clicks = record(el, 'war-column-click');
  const headEl = el.shadowRoot!.querySelector<HTMLElement>('.head')!;
  head(el, 'name')!.dispatchEvent(ptr('pointerdown', 10));
  headEl.dispatchEvent(ptr('pointerup', 13));
  expect(clicks).toHaveLength(1);
  expect(ends).toHaveLength(0);
  head(el, 'name')!.dispatchEvent(ptr('pointerdown', 10));
  headEl.dispatchEvent(ptr('pointermove', 140));
  await el.updateComplete;
  expect(head(el, 'qty')?.classList.contains('drop')).toBe(true);
  headEl.dispatchEvent(ptr('pointerup', 140));
  await el.updateComplete;
  expect(ends[0]?.detail).toEqual({ id: 'name', from: 0, to: 1 });
  expect(el.colsUi.cols.leaves().map((l) => l.id)).toEqual([
    'qty',
    'name',
    'price',
  ]);
  expect(cell(el, 'a', 'name')?.classList.contains('tree-cell')).toBe(false);
  head(el, 'qty')!.dispatchEvent(ptr('pointerdown', 10));
  headEl.dispatchEvent(ptr('pointermove', 300));
  await el.updateComplete;
  expect(head(el, 'price')?.classList.contains('drop')).toBe(false);
  headEl.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'Escape',
      bubbles: true,
      composed: true,
    }),
  );
  headEl.dispatchEvent(ptr('pointerup', 300));
  expect(el.colsUi.cols.leaves().map((l) => l.id)).toEqual([
    'qty',
    'name',
    'price',
  ]);
  head(el, 'name')!.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'ArrowLeft',
      altKey: true,
      bubbles: true,
      composed: true,
    }),
  );
  expect(el.colsUi.cols.leaves().map((l) => l.id)).toEqual([
    'name',
    'qty',
    'price',
  ]);
  const tree = await make(
    { columns: [{ field: 'qty' }, { field: 'name' }], treeColumn: 'name' },
    rowsData(),
  );
  tree.moveColumn('name', 0);
  await tree.updateComplete;
  expect(cell(tree, 'a', 'name')?.classList.contains('tree-cell')).toBe(true);
});

test('TREE-A03-F07 pinned columns stick to their side, release over the limit and shadow on scroll', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const el = await make(
    {
      layoutWidth: 500,
      columns: [
        { field: 'name', width: 100 },
        { field: 'qty', width: 100 },
        { field: 'price', width: 100 },
      ],
    },
    rowsData(),
  );
  const pins = record(el, 'war-column-pinned');
  el.pinColumn('price', 'right');
  el.pinColumn('qty', 'left');
  await el.updateComplete;
  expect(el.colsUi.cols.leaves().map((l) => l.id)).toEqual([
    'qty',
    'name',
    'price',
  ]);
  expect(pins).toHaveLength(2);
  expect(
    cell(el, 'a', 'qty')?.style.getPropertyValue('inset-inline-start'),
  ).toBe('0px');
  expect(
    cell(el, 'a', 'price')?.style.getPropertyValue('inset-inline-end'),
  ).toBe('0px');
  expect(cell(el, 'a', 'qty')?.classList.contains('pinned-edge')).toBe(true);
  expect(
    el.shadowRoot!.querySelector('.scroller')?.hasAttribute('data-scrolled'),
  ).toBe(false);
  const scroller = el.shadowRoot!.querySelector<HTMLElement>('.scroller')!;
  scroller.scrollLeft = 40;
  scroller.dispatchEvent(new Event('scroll'));
  await el.updateComplete;
  expect(scroller.getAttribute('data-scrolled')).toBe('true');
  el.unpinColumn('qty');
  expect(el.colsUi.cols.leaves().map((l) => l.id)).toEqual([
    'name',
    'qty',
    'price',
  ]);
  el.maxPinnedWidth = 150;
  el.colsUi.sync(new Map());
  el.pinColumn('name', 'left');
  expect(warn).toHaveBeenCalledWith(expect.stringContaining('maxPinnedWidth'));
  const rtl = await make(
    {
      layoutDirection: 'rtl',
      columns: [{ field: 'name', pinned: 'left' }, { field: 'qty' }],
    },
    rowsData(),
  );
  expect(rtl.shadowRoot!.querySelector('.scroller')?.getAttribute('dir')).toBe(
    'rtl',
  );
  expect(
    rtl.shadowRoot!.querySelector('.pinned')?.getAttribute('style') ?? '',
  ).toContain('inset-inline-start');
});

test('TREE-A03-F08 groups span their visible children, move together and hide when empty', async () => {
  const el = await make(
    {
      layoutWidth: 800,
      columns: [
        { field: 'name', width: 100 },
        {
          id: 'g',
          header: 'Numbers',
          children: [
            { field: 'qty', width: 80 },
            { field: 'price', width: 70 },
          ],
        },
        {
          id: 'h',
          header: 'Dates',
          children: [{ field: 'when', width: 90, hidden: true }],
        },
      ],
    },
    rowsData(),
  );
  const g = head(el, 'g')!;
  expect(g.style.getPropertyValue('grid-column')).toBe('2 / span 2');
  expect(g.getAttribute('aria-colspan')).toBe('2');
  expect(head(el, 'h')).toBeNull();
  expect(head(el, 'name')!.style.getPropertyValue('grid-row')).toBe(
    '1 / span 2',
  );
  expect(head(el, 'qty')!.style.getPropertyValue('grid-row')).toBe(
    '2 / span 1',
  );
  expect(el.shadowRoot!.querySelectorAll('.hrow')).toHaveLength(2);
  el.setColumnVisible('price', false);
  await el.updateComplete;
  expect(head(el, 'g')!.style.getPropertyValue('grid-column')).toBe(
    '2 / span 1',
  );
  el.setColumnVisible('price', true);
  el.moveColumn('g', 0);
  expect(el.colsUi.cols.leaves().map((l) => l.id)).toEqual([
    'qty',
    'price',
    'name',
  ]);
  el.setColumnWidth('qty', 120);
  el.setColumnWidth('price', 100);
  el.colsUi.cols.setWidth('price', 130);
  expect(el.getColumnLayout().widths['price']).toBe(130);
});

test('TREE-A03-F09 the column chooser hides, shows, searches and keeps the last column', async () => {
  const el = await make(
    {
      columnChooser: { searchable: true, position: 'left' },
      columns: [
        { field: 'name', header: 'Nombre' },
        {
          id: 'g',
          header: 'Group',
          children: [
            { field: 'qty', header: 'Cantidad' },
            { field: 'price', header: 'Precio' },
          ],
        },
      ],
    },
    rowsData(),
  );
  const changes = record(el, 'war-column-visibility-change');
  el.showColumnChooser();
  await el.updateComplete;
  const chooser = el.shadowRoot!.querySelector('.chooser')!;
  expect(chooser.getAttribute('data-position')).toBe('left');
  expect(el.setColumnVisible('qty', false)).toBe(true);
  expect(changes[0]?.detail).toEqual({ id: 'qty', visible: false });
  await el.updateComplete;
  const box =
    el.shadowRoot!.querySelector<HTMLInputElement>('[data-chooser="g"]')!;
  expect(box.indeterminate).toBe(true);
  expect(el.setColumnVisible('g', false)).toBe(true);
  expect(el.setColumnVisible('name', false)).toBe(false);
  expect(el.colsUi.cols.leaves().map((l) => l.id)).toEqual(['name']);
  el.setColumnVisible('g', true);
  el.colsUi.chooserQuery = 'CANTIDAD';
  el.requestUpdate();
  await el.updateComplete;
  expect(el.colsUi.cols.chooserItems('cantidád').map((i) => i.id)).toEqual([
    'g',
    'qty',
  ]);
  const unique = el.shadowRoot!.querySelectorAll('[data-chooser]');
  expect(unique.length).toBe(2);
});

test('TREE-A03-F10 header templates receive context and fall back when they throw', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const seen: unknown[] = [];
  const el = await make(
    {
      sortModel: [{ colId: 'qty', sort: 'asc' }],
      columns: [
        {
          field: 'name',
          header: 'Name',
          headerTooltip: 'The name',
          headerClass: 'custom',
        },
        {
          field: 'qty',
          headerTemplate: (c: unknown) => (seen.push(c), 'Quantity!'),
        },
        {
          field: 'price',
          header: 'Price',
          headerTemplate: () => {
            throw new Error('bad');
          },
        },
      ],
    },
    rowsData(),
  );
  expect(head(el, 'name')?.title).toBe('The name');
  expect(head(el, 'name')?.classList.contains('custom')).toBe(true);
  expect(head(el, 'qty')?.textContent).toContain('Quantity!');
  expect(seen[0]).toMatchObject({ sort: { sort: 'asc' }, groupPath: [] });
  expect(head(el, 'price')?.textContent).toContain('Price');
  expect(warn).toHaveBeenCalled();
  expect(
    head(el, 'qty')?.querySelector('.resize')?.getAttribute('tabindex'),
  ).toBe('0');
  expect(head(el, 'qty')?.getAttribute('tabindex')).toBe('0');
  const clicks = record(el, 'war-column-click');
  const button = document.createElement('button');
  head(el, 'name')!.append(button);
  button.dispatchEvent(ptr('pointerdown', 5));
  el.shadowRoot!.querySelector('.head')!.dispatchEvent(ptr('pointerup', 5));
  expect(clicks).toHaveLength(0);
  el.headerRowHeight = 'auto';
  await el.updateComplete;
  expect(
    el.shadowRoot!.querySelector('.head')?.classList.contains('auto'),
  ).toBe(true);
});

test('TREE-A03-F11 the footer aggregates by scope and honours pinned columns', async () => {
  const el = await make(
    {
      showFooter: true,
      defaultExpandDepth: 0,
      columns: [
        { field: 'name', pinned: 'left', aggregate: 'count' },
        { field: 'qty', aggregate: 'sum', type: 'number' },
        {
          field: 'price',
          aggregate: (rows: readonly unknown[]) => `n=${rows.length}`,
          footerTemplate: ({ values }: { values: readonly unknown[] }) =>
            `[${String(values[0])}]`,
        },
      ],
    },
    rowsData(),
  );
  expect(el.getFooterValues()).toMatchObject({ name: 3, qty: 1234.5 + 5 + 7 });
  expect(
    el
      .shadowRoot!.querySelector('.foot .fcell[data-col="qty"]')
      ?.textContent?.trim(),
  ).toBe('1,246.5');
  expect(
    el.shadowRoot!.querySelector('.foot .fcell[data-col="price"]')?.textContent,
  ).toContain('[n=3]');
  expect(
    el
      .shadowRoot!.querySelector('.foot .fcell[data-col="name"]')
      ?.classList.contains('pinned'),
  ).toBe(true);
  el.footerAggregateScope = 'leaves';
  expect(el.getFooterValues()['qty']).toBe(5 + 7);
  el.footerAggregateScope = 'visible';
  expect(el.getFooterValues()['name']).toBe(2);
  void el.expandRow('a');
  expect(el.getFooterValues()['name']).toBe(3);
  el.applyTransaction({ update: [{ id: 'b', name: 'Beta', qty: 100 }] });
  expect(el.getFooterValues()['qty']).toBe(1234.5 + 5 + 100);
  const css = (
    el.constructor as unknown as { elementStyles: { cssText: string }[] }
  ).elementStyles
    .map((s) => s.cssText)
    .join('');
  expect(css).toContain('inset-block-end: 0');
});

test('TREE-A03-F12 custom types extend built-ins and cell templates get the full context', async () => {
  expect(
    WarTreeGrid.registerColumnType('money', {
      extends: 'currency',
      currency: 'EUR',
      align: 'center',
    }),
  ).toBe(true);
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  expect(WarTreeGrid.registerColumnType('money', {})).toBe(false);
  expect(warn).toHaveBeenCalledTimes(1);
  expect(
    WarTreeGrid.registerColumnType(
      'money',
      { extends: 'currency', currency: 'GBP' },
      { override: true },
    ),
  ).toBe(true);
  const contexts: unknown[] = [];
  const el = await make(
    {
      defaultExpandDepth: 1,
      columns: [
        {
          field: 'name',
          cellTemplate: (c: unknown) => (contexts.push(c), 'T'),
          cellClass: (c: { level: number }) => `lvl${c.level}`,
        },
        { field: 'price', type: 'money' },
        {
          id: 'own',
          field: 'price',
          type: 'money',
          align: 'end',
          currency: 'JPY',
          comparator: () => 0,
        },
      ],
      columnTypes: { local: { extends: 'number', align: 'center' } },
    },
    rowsData(),
  );
  expect(contexts[0]).toMatchObject({
    level: 0,
    isExpanded: true,
    hasChildren: true,
    value: 'Alpha',
  });
  expect(cell(el, 'a1', 'name')?.classList.contains('lvl1')).toBe(true);
  expect(cell(el, 'a', 'price')?.textContent?.trim()).toBe('£9.50');
  expect(cell(el, 'a', 'price')?.dataset['align']).toBe('end');
  expect(cell(el, 'a', 'own')?.dataset['align']).toBe('end');
  expect(cell(el, 'a', 'own')?.textContent).toContain('¥');
  expect(el.colsUi.cols.alignOf({ type: 'local' })).toBe('center');
});

test('TREE-A03-F13 fixed row height gives every row the same exact height', async () => {
  const el = await make({ rowHeight: 40 }, rowsData());
  expect(treeRow(el, 'a')?.style.getPropertyValue('block-size')).toBe('40px');
  expect(treeRow(el, 'b')?.style.getPropertyValue('block-size')).toBe('40px');
  const many = await make(
    { rowHeight: 20, viewportRows: 10 },
    Array.from({ length: 200000 }, (_, i) => ({ id: `r${i}`, name: 'n' })),
  );
  const spacer = many.shadowRoot!.querySelector<HTMLElement>(
    'div[role="presentation"]:last-of-type',
  )!;
  expect(parseInt(spacer.style.getPropertyValue('block-size'), 10)).toBe(
    (200000 - 10) * 20,
  );
  many.scrollToRow(1000);
  await many.updateComplete;
  expect(treeKeys(many)[0]).toBe('r995');
  const top = many.shadowRoot!.querySelector<HTMLElement>('[data-top]')!;
  expect(parseInt(top.style.getPropertyValue('block-size'), 10)).toBe(995 * 20);
  expect(treeKeys(many).length).toBeLessThanOrEqual(15);
  const css = (
    el.constructor as unknown as { elementStyles: { cssText: string }[] }
  ).elementStyles
    .map((s) => s.cssText)
    .join('');
  expect(css).toContain('white-space: nowrap');
});

test('TREE-A03-F14 auto row height measures rows, bounds them and resets', async () => {
  const el = await make(
    {
      rowHeightMode: 'auto',
      estimatedRowHeight: 50,
      minRowHeight: 30,
      maxRowHeight: 80,
    },
    rowsData(),
  );
  const changes = record(el, 'war-row-height-change');
  expect(treeRow(el, 'a')?.style.getPropertyValue('min-block-size')).toBe(
    '50px',
  );
  el.resetRowHeights();
  await el.updateComplete;
  expect(changes.length).toBeGreaterThan(0);
  expect(
    el.colsUi.heightOf(
      {
        kind: 'node',
        node: el.getNodeById('a')!,
        level: 1,
        posinset: 1,
        setsize: 1,
        key: 'a',
      },
      0,
    ),
  ).toBe(50);
  el.resetRowHeights();
  await el.updateComplete;
  const wrap = await make(
    { rowHeightMode: 'auto', columns: [{ field: 'name', wrapText: true }] },
    rowsData(),
  );
  expect(cell(wrap, 'a', 'name')?.classList.contains('wrap')).toBe(true);
});

test('TREE-A03-F15 a height callback is cached, refreshable and exact through prefix sums', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const getRowHeight = vi.fn(
    (c: { row: unknown; level: number; index: number }) =>
      (c.row as { id: string }).id === 'bad' ? 'x' : 20 + c.index * 10,
  );
  const el = await make(
    { rowHeightMode: 'callback', getRowHeight, rowHeight: 24 },
    [
      { id: 'r0', name: 'a' },
      { id: 'r1', name: 'b' },
      { id: 'bad', name: 'c' },
    ],
  );
  expect(getRowHeight.mock.calls[0]?.[0]).toMatchObject({ level: 0, index: 0 });
  expect(treeRow(el, 'r1')?.style.getPropertyValue('block-size')).toBe('30px');
  expect(treeRow(el, 'bad')?.style.getPropertyValue('block-size')).toBe('24px');
  expect(warn).toHaveBeenCalled();
  const calls = getRowHeight.mock.calls.length;
  el.requestUpdate();
  await el.updateComplete;
  expect(getRowHeight.mock.calls.length).toBe(calls);
  el.refreshRowHeights();
  await el.updateComplete;
  expect(getRowHeight.mock.calls.length).toBeGreaterThan(calls);
  const heights = el.colsUi.heights(el.getRows());
  expect(heights.offset(2)).toBe(20 + 30);
  expect(heights.indexAt(49)).toBe(1);
  expect(heights.indexAt(50)).toBe(2);
});

test('TREE-A03-F16 density presets set row height, padding and target sizes', async () => {
  const el = await make({ density: 'compact' }, rowsData());
  const presets = el.colsUi.densityPresets();
  expect(presets['compact']).toEqual({
    rowHeight: 28,
    cellPadding: 4,
    target: 24,
  });
  expect(presets['comfortable']!.target).toBeGreaterThanOrEqual(44);
  expect(presets['compact']!.target).toBeGreaterThanOrEqual(24);
  const scroller = el.shadowRoot!.querySelector<HTMLElement>('.scroller')!;
  expect(scroller.style.getPropertyValue('--war-grid-row-height')).toBe('28px');
  expect(scroller.style.getPropertyValue('--war-grid-cell-padding')).toBe(
    '4px',
  );
  expect(scroller.style.getPropertyValue('--_target')).toBe('24px');
  el.rowHeight = 50;
  el.density = 'comfortable';
  await el.updateComplete;
  expect(scroller.style.getPropertyValue('--war-grid-row-height')).toBe('50px');
  expect(scroller.style.getPropertyValue('--war-grid-cell-padding')).toBe(
    '12px',
  );
  expect(scroller.style.getPropertyValue('--_target')).toBe('44px');
  el.registerDensity('tiny', { rowHeight: 20, cellPadding: 2, target: 24 });
  el.rowHeight = undefined;
  el.density = 'tiny';
  await el.updateComplete;
  expect(scroller.style.getPropertyValue('--war-grid-row-height')).toBe('20px');
  expect(el.shadowRoot!.querySelector('.row')).not.toBeNull();
  await treeDelay();
});

test('TREE-A03-F17 column spans widen a cell, skip covered cells and stop at pins', async () => {
  const el = await make(
    {
      layoutWidth: 600,
      getColSpan: ({
        row,
        column,
      }: {
        row: { id: string };
        column: { field?: string };
      }) => (row.id === 'a' && column.field === 'name' ? 5 : 1),
      columns: [
        { field: 'name', width: 100 },
        { field: 'qty', width: 100 },
        { field: 'price', width: 100, pinned: 'right' },
      ],
    },
    rowsData(),
  );
  expect(cell(el, 'a', 'name')?.style.getPropertyValue('grid-column')).toBe(
    '1 / span 2',
  );
  expect(cell(el, 'a', 'qty')).toBeNull();
  expect(cell(el, 'a', 'price')).not.toBeNull();
  expect(cell(el, 'b', 'qty')).not.toBeNull();
  el.spanAcrossPinned = true;
  await el.updateComplete;
  expect(cell(el, 'a', 'name')?.style.getPropertyValue('grid-column')).toBe(
    '1 / span 3',
  );
  expect(cell(el, 'a', 'price')).toBeNull();
});

test('TREE-A03-F18 collapsible groups switch children by showWhen and validate at init', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const el = await make(
    {
      columns: [
        { field: 'name' },
        {
          id: 'g',
          header: 'Money',
          collapsible: true,
          children: [
            { field: 'qty', showWhen: 'open' },
            { field: 'price', showWhen: 'open' },
            { id: 'sum', field: 'when', showWhen: 'closed' },
          ],
        },
      ],
    },
    rowsData(),
  );
  const toggles = record(el, 'war-column-group-toggle');
  expect(el.colsUi.cols.leaves().map((l) => l.id)).toEqual([
    'name',
    'qty',
    'price',
  ]);
  expect(el.toggleColumnGroup('g')).toBe(true);
  await el.updateComplete;
  expect(el.colsUi.cols.leaves().map((l) => l.id)).toEqual(['name', 'sum']);
  expect(toggles[0]?.detail).toEqual({ id: 'g', collapsed: true });
  el.setColumnVisible('qty', false);
  el.showColumnChooser();
  await el.updateComplete;
  expect(
    el.colsUi.cols.chooserItems().find((i) => i.id === 'price')?.byGroup,
  ).toBe(true);
  expect(el.shadowRoot!.querySelector('.chooser')?.textContent).toContain(
    'hidden by group',
  );
  expect(warn).not.toHaveBeenCalled();
  await make(
    {
      columns: [
        {
          id: 'g2',
          collapsible: true,
          children: [{ field: 'qty', showWhen: 'open' }],
        },
      ],
    },
    rowsData(),
  );
  expect(warn).toHaveBeenCalledWith(expect.stringContaining('g2'));
});

test('TREE-A03-F19 column state round-trips, migrates and ignores unknown ids', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const cols = [
    { field: 'name', width: 100 },
    { field: 'qty', width: 100 },
    { field: 'price', width: 100 },
  ];
  const el = await make({ columns: cols, stateVersion: 2 }, rowsData());
  const changes = record(el, 'war-column-state-change');
  el.setColumnWidth('name', 150);
  el.moveColumn('price', 0);
  el.pinColumn('qty', 'right');
  await treeDelay(120);
  expect(changes).toHaveLength(1);
  const state = el.getColumnState();
  expect(state.version).toBe(2);
  const other = await make({ columns: cols, stateVersion: 2 }, rowsData());
  other.applyColumnState(JSON.parse(JSON.stringify(state)));
  expect(other.getColumnState()).toEqual(state);
  other.applyColumnState({
    version: 2,
    columns: [{ id: 'ghost', width: 1 }],
    order: [],
    collapsedGroups: [],
  });
  expect(warn).toHaveBeenCalledWith(expect.stringContaining('ghost'));
  expect(other.getColumnLayout().widths['name']).toBe(100);
  const migrated = await make(
    {
      columns: cols,
      stateVersion: 2,
      onStateMigrate: (
        s: { widths: Record<string, number> },
        from: number,
      ) => ({
        version: 2,
        from,
        columns: Object.entries(s.widths).map(([id, width]) => ({ id, width })),
        order: [],
        collapsedGroups: [],
      }),
    },
    rowsData(),
  );
  migrated.applyColumnState({ version: 1, widths: { qty: 222 } });
  expect(migrated.getColumnLayout().widths['qty']).toBe(222);
  expect(migrated.getColumnLayout().widths['name']).toBe(100);
  other.resetColumnState();
  expect(
    other
      .getColumnState()
      .columns.every((c) => !c.pinned && c.width === undefined),
  ).toBe(true);
});

test('TREE-A03-F20 responsive priorities hide and restore columns and RTL mirrors layout', async () => {
  const el = await make(
    {
      responsive: true,
      layoutWidth: 1000,
      columns: [
        { field: 'name', width: 200, priority: 10 },
        { field: 'qty', width: 200, priority: 1 },
        { field: 'price', width: 200, priority: 5 },
        { field: 'when', width: 200, priority: 3 },
      ],
    },
    rowsData(),
  );
  const hidden = record(el, 'war-columns-auto-hidden');
  expect(el.colsUi.cols.leaves()).toHaveLength(4);
  el.layoutWidth = 450;
  await el.updateComplete;
  expect(el.colsUi.cols.leaves().map((l) => l.id)).toEqual(['name', 'price']);
  expect((hidden[0]?.detail as { ids: string[] }).ids).toEqual(['qty', 'when']);
  el.layoutWidth = 650;
  await el.updateComplete;
  expect(el.colsUi.cols.leaves().map((l) => l.id)).toEqual([
    'name',
    'price',
    'when',
  ]);
  el.setColumnVisible('when', false);
  el.layoutWidth = 2000;
  await el.updateComplete;
  expect(el.colsUi.cols.leaves().map((l) => l.id)).toEqual([
    'name',
    'qty',
    'price',
  ]);
  const rtl = await make(
    { layoutDirection: 'rtl', columns: [{ field: 'name' }, { field: 'qty' }] },
    treeNested(),
  );
  expect(rtl.colsUi.rtl).toBe(true);
  const css = (
    rtl.constructor as unknown as { elementStyles: { cssText: string }[] }
  ).elementStyles
    .map((s) => s.cssText)
    .join('');
  expect(css).toContain('inset-inline-start');
  expect(css).toContain(':dir(rtl)');
});
