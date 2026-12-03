import { createGrid, createRowTransactions } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

const source = `const tx = createRowTransactions(grid, { getRowId: (r) => r.id });
const result = tx.applyTransaction({ update: [{ id: 5, price: 99, volume: 3 }] });
console.log(result.update.length, result.missing);`;

interface Instrument {
  id: number;
  name: string;
  price: number;
  volume: number;
}

export default {
  featureId: 'GRID-A03-F17',
  title: 'Transaction: update rows',
  description: 'Update a batch of instruments by id in one transaction.',
  expectedBehavior:
    'Updated rows refresh in place. When the sorted field changes, rows move to their sorted position.',
  controls: [
    {
      name: 'count',
      label: 'Rows to update',
      type: 'number',
      min: 1,
      max: 1000,
      default: 50,
    },
    {
      name: 'sortField',
      label: 'Update the sorted field',
      type: 'checkbox',
      default: false,
    },
  ],
  api: [
    {
      kind: 'Method',
      name: 'applyTransaction',
      description: 'Applies update rows matched by getRowId.',
    },
    {
      kind: 'Property',
      name: 'RowNodeTransaction.missing',
      description: 'Update rows whose id is unknown.',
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
    const grid = createGrid<Instrument>({
      batching: 'sync',
      rows: Array.from({ length: 1000 }, (_, i) => ({
        id: i + 1,
        name: `Instrument ${i + 1}`,
        price: 10 + i,
        volume: 0,
      })),
      columns: [
        { id: 'name', field: 'name' },
        { id: 'price', field: 'price' },
        { id: 'volume', field: 'volume' },
      ],
      getRowId: (row) => row.id,
    });
    grid.setSort([{ columnId: 'price', direction: 'asc' }]);
    const tx = createRowTransactions(grid, { getRowId: (row) => row.id });
    const table = doc.createElement('table');
    table.setAttribute('aria-label', 'Instruments');
    const body = table.createTBody();
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    status.textContent = 'Ready';
    const draw = () => {
      body.replaceChildren();
      for (const row of grid.getVisibleRows().slice(0, 8)) {
        const tr = body.insertRow();
        tr.insertCell().textContent = row.name;
        tr.insertCell().textContent = String(row.price);
        tr.insertCell().textContent = String(row.volume);
      }
    };
    const report = (updated: number, missing: number) => {
      const first = grid.getVisibleRows()[0];
      status.textContent = `Updated ${updated} rows, ${missing} missing. First row: ${first?.name ?? 'none'}`;
    };
    const apply = action(doc, 'Apply update', () => {
      const count = Math.max(1, Math.min(1000, Number(values.count) || 1));
      const update = Array.from({ length: count }, (_, i) => ({
        id: i + 1,
        name: `Instrument ${i + 1}`,
        price: values.sortField ? 5000 + i : 10 + i,
        volume: 7,
      }));
      const result = tx.applyTransaction({ update });
      draw();
      report(result.update.length, result.missing.length);
    });
    const unknown = action(doc, 'Update unknown id', () => {
      const result = tx.applyTransaction({
        update: [{ id: 99999, name: 'Ghost', price: 1, volume: 1 }],
      });
      draw();
      report(result.update.length, result.missing.length);
    });
    draw();
    target.append(apply, unknown, status, table);
  },
} satisfies Example;
