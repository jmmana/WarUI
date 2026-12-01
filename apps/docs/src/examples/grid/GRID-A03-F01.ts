import { createLocalGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

const source = `const grid = createLocalGrid({
  rowData: products,
  columnDefs: [{ field: 'sku' }, { field: 'name', headerName: 'Name' }],
  onGridReady: ({ api }) => console.log(api.getDisplayedRowCount()),
});`;

interface Item {
  sku: string;
  name: string;
  category?: string;
  price: number;
  stock: number;
}

const makeRows = (count: number): Item[] =>
  Array.from({ length: count }, (_, i) => ({
    sku: `SKU-${String(i + 1).padStart(4, '0')}`,
    name: `Product ${i + 1}`,
    ...(i % 5 === 3 ? {} : { category: ['Tools', 'Toys', 'Food'][i % 3] }),
    price: 5 + ((i * 7) % 40),
    stock: (i * 3) % 11,
  })) as Item[];

export default {
  featureId: 'GRID-A03-F01',
  title: 'Bind a local array of row objects',
  description:
    'Display a plain in-memory array by mapping columns to object keys.',
  expectedBehavior:
    'One row per element in array order. Missing fields render as empty cells.',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createLocalGrid',
      description: 'Binds rowData and columnDefs to a headless grid.',
    },
    {
      kind: 'Method',
      name: 'getDisplayedRowCount',
      description: 'Counts displayed rows.',
      type: '() => number',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const doc = target.ownerDocument;
    const slider = doc.createElement('input');
    slider.type = 'range';
    slider.min = '0';
    slider.max = '1000';
    slider.value = '12';
    const size = doc.createElement('label');
    size.append('Row count ', slider);
    const stock = doc.createElement('input');
    stock.type = 'checkbox';
    stock.checked = true;
    const toggle = doc.createElement('label');
    toggle.append(stock, 'Show stock column');
    const status = doc.createElement('output');
    status.setAttribute('aria-label', 'Displayed row count');
    const consoleLog = doc.createElement('ol');
    consoleLog.setAttribute('role', 'log');
    consoleLog.setAttribute('aria-label', 'Demo console');
    const host = doc.createElement('div');

    let current: ReturnType<typeof createLocalGrid<Item>> | undefined;
    const build = () => {
      current?.dispose();
      const defs = [
        { field: 'sku' },
        { field: 'name', headerName: 'Name' },
        { field: 'category', headerName: 'Category' },
        { field: 'price', headerName: 'Price' },
        ...(stock.checked ? [{ field: 'stock', headerName: 'Stock' }] : []),
      ];
      const api = createLocalGrid<Item>({
        rowData: makeRows(slider.valueAsNumber),
        columnDefs: defs,
      });
      current = api;
      const ids = defs.map((d) => d.field);
      const rows = api.grid.getVisibleRows();
      status.value = `${api.getDisplayedRowCount()} rows`;
      const grid = doc.createElement('div');
      grid.setAttribute('role', 'grid');
      grid.setAttribute('aria-label', 'Products');
      grid.setAttribute('aria-rowcount', String(rows.length + 1));
      grid.setAttribute('aria-colcount', String(ids.length));
      const cells: HTMLElement[][] = [];
      const addRow = (kind: 'columnheader' | 'gridcell', texts: string[]) => {
        const row = doc.createElement('div');
        row.setAttribute('role', 'row');
        row.setAttribute('aria-rowindex', String(cells.length + 1));
        row.style.display = 'flex';
        const line = texts.map((text, c) => {
          const cell = doc.createElement('div');
          cell.setAttribute('role', kind);
          cell.setAttribute('aria-colindex', String(c + 1));
          cell.tabIndex = cells.length === 0 && c === 0 ? 0 : -1;
          cell.style.minWidth = '8rem';
          cell.textContent = text;
          return cell;
        });
        row.append(...line);
        cells.push(line);
        grid.append(row);
      };
      addRow(
        'columnheader',
        ids.map((id) => api.getHeaderName(id)),
      );
      for (const row of rows)
        addRow(
          'gridcell',
          ids.map((id) => api.getCellText(row, id)),
        );
      grid.addEventListener('keydown', (event) => {
        const target = event.target as HTMLElement;
        let r = cells.findIndex((line) => line.includes(target));
        if (r < 0) return;
        let c = cells[r]!.indexOf(target);
        const last = cells[r]!.length - 1;
        if (event.key === 'ArrowRight') c = Math.min(c + 1, last);
        else if (event.key === 'ArrowLeft') c = Math.max(c - 1, 0);
        else if (event.key === 'ArrowDown')
          r = Math.min(r + 1, cells.length - 1);
        else if (event.key === 'ArrowUp') r = Math.max(r - 1, 0);
        else if (event.key === 'Home') c = 0;
        else if (event.key === 'End') c = last;
        else return;
        event.preventDefault();
        target.tabIndex = -1;
        const next = cells[r]![c]!;
        next.tabIndex = 0;
        next.focus();
      });
      host.replaceChildren(grid);
    };
    slider.addEventListener('input', build);
    stock.addEventListener('change', build);
    target.append(
      size,
      toggle,
      action(doc, 'Log row count', () => {
        const line = doc.createElement('li');
        line.textContent = `getDisplayedRowCount() = ${current?.getDisplayedRowCount() ?? 0}`;
        consoleLog.append(line);
      }),
      status,
      host,
      consoleLog,
    );
    build();
  },
} satisfies Example;
