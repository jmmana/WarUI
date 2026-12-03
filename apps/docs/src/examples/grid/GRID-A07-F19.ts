import { createClassRules, createGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

const source = `const rules = createClassRules(grid, {
  columns: [{ id: 'change', classRules: { 'is-negative': ({ value }) => value < 0 } }],
  rowClassRules: { 'row-halted': ({ row }) => row.halted },
});
rules.applyCell(cellElement, row, 'change');`;

interface Tick {
  symbol: string;
  price: number;
  change: number;
  halted: boolean;
}

const columns = [
  { id: 'symbol', header: 'Symbol' },
  { id: 'price', header: 'Price' },
  { id: 'change', header: 'Change' },
  { id: 'status', header: 'Status' },
] as const;

export default {
  featureId: 'GRID-A07-F19',
  title: 'Rule-driven cell CSS classes',
  description: 'A ticker grid whose cells and rows get classes from rules.',
  expectedBehavior:
    'Classes toggle as values cross thresholds. The overlay lists the active classes of the focused cell.',
  controls: [
    { name: 'live', label: 'Live updates', type: 'checkbox', default: false },
    {
      name: 'threshold',
      label: 'Crash threshold',
      type: 'number',
      default: -2,
    },
    {
      name: 'halted',
      label: 'Highlight halted rows',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'overlay',
      label: 'Show applied classes',
      type: 'checkbox',
      default: true,
    },
  ],
  api: [
    {
      kind: 'Method',
      name: 'createClassRules',
      description: 'Creates the rule controller.',
    },
    {
      kind: 'Property',
      name: 'classRules',
      description: 'Class name to predicate map per column.',
    },
    {
      kind: 'Property',
      name: 'rowClassRules',
      description: 'Class name to predicate map for rows.',
    },
    {
      kind: 'Method',
      name: 'refreshCells',
      description: 'Re-evaluates applied elements.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    const threshold = Number(values.threshold);
    let rows: Tick[] = [
      { symbol: 'ACME', price: 50, change: -3, halted: false },
      { symbol: 'BETA', price: 20, change: 1.5, halted: false },
      { symbol: 'GAMA', price: 80, change: -0.5, halted: false },
      { symbol: 'HALT', price: 10, change: 0, halted: true },
    ];
    const grid = createGrid<Tick>({
      batching: 'sync',
      rows,
      columns: [
        { id: 'symbol', field: 'symbol' },
        { id: 'price', field: 'price' },
        { id: 'change', field: 'change' },
        { id: 'status', valueGetter: (r) => (r.halted ? 'Halted' : 'Trading') },
      ],
    });
    const rules = createClassRules(grid, {
      columns: [
        {
          id: 'change',
          classRules: {
            'is-positive': ({ value }) => (value as number) > 0,
            'is-negative': ({ value }) => (value as number) < 0,
            'is-crash': ({ value }) => (value as number) < threshold,
          },
        },
      ],
      rowClassRules: {
        'row-halted': ({ row }) => values.halted === true && row.halted,
      },
    });
    const text = (row: Tick, id: string) =>
      id === 'price' || id === 'change'
        ? Number(grid.getCellValue(row, id)).toFixed(2)
        : String(grid.getCellValue(row, id));
    const root = doc.createElement('div');
    root.setAttribute('role', 'grid');
    root.setAttribute('aria-label', 'Ticker');
    const head = doc.createElement('div');
    head.setAttribute('role', 'row');
    for (const c of columns) {
      const h = doc.createElement('span');
      h.setAttribute('role', 'columnheader');
      h.textContent = c.header;
      head.append(h, ' ');
    }
    root.append(head);
    const overlay = doc.createElement('p');
    overlay.setAttribute('role', 'status');
    overlay.setAttribute('aria-label', 'Applied classes');
    overlay.textContent = 'Focus a cell to list its classes';
    const rowEls: HTMLElement[] = [];
    const cellEls: HTMLElement[][] = [];
    rows.forEach((_row, r) => {
      const rowEl = doc.createElement('div');
      rowEl.setAttribute('role', 'row');
      const cells: HTMLElement[] = [];
      for (const c of columns) {
        const cell = doc.createElement('span');
        cell.setAttribute('role', 'gridcell');
        cell.tabIndex = 0;
        cell.style.marginInlineEnd = '1rem';
        cell.addEventListener('focus', () => {
          if (values.overlay !== true) return;
          const list = [...cell.classList].join(' ') || '(none)';
          overlay.textContent = `${c.header}: ${list}`;
        });
        rowEl.append(cell, ' ');
        cells.push(cell);
      }
      rowEls.push(rowEl);
      cellEls.push(cells);
      root.append(rowEl);
    });
    const paint = () => {
      rows.forEach((row, r) => {
        rules.applyRow(rowEls[r] as HTMLElement, row, r);
        columns.forEach((c, i) => {
          const cell = cellEls[r]?.[i] as HTMLElement;
          cell.textContent = text(row, c.id);
          rules.applyCell(cell, row, c.id, r);
        });
      });
    };
    const tick = (deltas: number[]) => {
      rows = rows.map((row, i) =>
        row.halted
          ? row
          : {
              ...row,
              change: row.change + (deltas[i] ?? 0),
              price: row.price + (deltas[i] ?? 0),
            },
      );
      grid.setRows(rows);
      paint();
    };
    paint();
    const advance = action(doc, 'Advance prices', () => tick([4, 0, -2, 0]));
    if (values.live === true) {
      const timer = window.setInterval(() => {
        if (!target.isConnected) {
          window.clearInterval(timer);
          return;
        }
        tick(rows.map(() => Math.round((Math.random() - 0.5) * 4)));
      }, 1000);
    }
    target.append(advance, root);
    if (values.overlay === true) target.append(overlay);
  },
} satisfies Example;
