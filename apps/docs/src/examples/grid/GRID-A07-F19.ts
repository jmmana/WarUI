import { createClassRules, createGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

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
      ...Array.from({ length: 496 }, (_, i) => ({
        symbol: `S${String(i + 5).padStart(3, '0')}`,
        price: 10 + ((i * 17) % 90),
        change: ((i * 7) % 11) - 5 + 0.25,
        halted: i % 40 === 0,
      })),
    ];
    const fixed = (value: unknown) => Number(value).toFixed(2);
    const grid = createGrid<Tick>({
      batching: 'sync',
      rows,
      columns: [
        { id: 'symbol', field: 'symbol', header: 'Symbol', width: 120 },
        {
          id: 'price',
          field: 'price',
          header: 'Price',
          width: 120,
          valueFormatter: fixed,
        },
        {
          id: 'change',
          field: 'change',
          header: 'Change',
          width: 120,
          valueFormatter: fixed,
        },
        {
          id: 'status',
          header: 'Status',
          width: 140,
          valueGetter: (r) => (r.halted ? 'Halted' : 'Trading'),
        },
      ],
      getRowId: (r) => r.symbol,
      defaultColDef: { sortable: true },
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
    const scratch = doc.createElement('span');
    const classesOf = (row: Tick, columnId: string) => {
      scratch.className = '';
      rules.applyCell(scratch, row, columnId, 0);
      return scratch.className;
    };
    const overlay = { value: '' } as { value: string };
    let output: HTMLOutputElement | undefined;
    const demo = mountGridDemo(target, {
      grid,
      label: 'Ticker',
      selection: 'none',
      cellClass: (row, columnId) => classesOf(row, columnId),
      rowClass: (row) => {
        scratch.className = '';
        rules.applyRow(scratch, row, 0);
        return scratch.className;
      },
      onActiveCellChange: (cell) => {
        if (!output || !cell || cell.rowIndex < 0) return;
        const row = grid.getVisibleRows()[cell.rowIndex];
        if (!row) return;
        const header = grid
          .getColumns()
          .find((c) => c.id === cell.columnId)?.header;
        overlay.value = `${header ?? cell.columnId}: ${classesOf(row, cell.columnId) || '(none)'}`;
        output.value = overlay.value;
      },
    });
    if (values.overlay === true)
      output = demo.output(
        'Applied classes',
        'Focus a cell to list its classes',
        'Applied classes',
      );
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
      demo.refresh();
    };
    demo.button('Advance prices', () => tick([4, 0, -2, 0]));
    if (values.live === true) {
      const timer = window.setInterval(() => {
        if (!target.isConnected) {
          window.clearInterval(timer);
          return;
        }
        tick(rows.map(() => Math.round((Math.random() - 0.5) * 4)));
      }, 1000);
    }
  },
} satisfies Example;
