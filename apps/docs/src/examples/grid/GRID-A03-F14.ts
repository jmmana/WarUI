import type { Example } from '../../lib/examples.js';
import {
  createCellEditing,
  createComputedColumns,
  createGrid,
  createValueSetters,
  type GridApi,
} from '@warlockcode/warui-core';
import { mountGridDemo } from './_demo/index.js';

interface Line {
  id: string;
  qty: number;
  price: number;
}

const source = `const computed = createComputedColumns({
  sourceColumnIds: ['qty', 'price'],
  columns: [
    { id: 'sub', dependsOn: ['qty', 'price'], valueGetter: ({ data }) => data.qty * data.price },
    { id: 'tax', dependsOn: ['sub'], valueGetter: ({ getValue }) => getValue('sub') * 0.1 },
  ],
});
computed.getDependents(['qty']); // ['sub', 'tax']`;

export default {
  featureId: 'GRID-A03-F14',
  title: 'Computed columns with declared dependencies',
  description:
    'dependsOn lets a change refresh only the dependent computed cells, in topological order.',
  expectedBehavior:
    'Editing qty recomputes Subtotal, then Tax, then Total in the same row only. With declarations off the computed cells go stale.',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'dependsOn',
      description: 'Column ids a computed column reads.',
    },
    {
      kind: 'Property',
      name: 'valueGetter',
      description: 'Computes the value from the row and other columns.',
    },
    {
      kind: 'Event',
      name: 'onCellValueChanged',
      description: 'Lists the refreshed dependent columns.',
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
    const grid = createGrid<Line>({
      batching: 'sync',
      development: false,
      rows: [
        { id: 'l1', qty: 2, price: 10 },
        { id: 'l2', qty: 1, price: 5 },
      ],
      columns: [
        { id: 'qty', field: 'qty', header: 'Qty', width: 90 },
        { id: 'price', field: 'price', header: 'Price', width: 90 },
        ...['sub', 'tax', 'total'].map((id) => ({
          id,
          header: id.charAt(0).toUpperCase() + id.slice(1),
          width: 100,
          valueGetter: (row: Line) => shown.get(row.id)?.[id],
        })),
      ],
      getRowId: (r) => r.id,
      defaultColDef: { sortable: true },
    });
    const computed = createComputedColumns<Line>({
      sourceColumnIds: ['qty', 'price'],
      columns: [
        {
          id: 'sub',
          dependsOn: ['qty', 'price'],
          valueGetter: ({ data }) => data.qty * data.price,
        },
        {
          id: 'tax',
          dependsOn: ['sub'],
          valueGetter: ({ getValue }) => (getValue('sub') as number) * 0.1,
        },
        {
          id: 'total',
          dependsOn: ['sub', 'tax'],
          valueGetter: ({ getValue }) =>
            (getValue('sub') as number) + (getValue('tax') as number),
        },
      ],
    });
    const shown = new Map<string, Record<string, unknown>>();
    for (const row of grid.getState().rows)
      shown.set(row.id, computed.computeRow(row, ['sub', 'tax', 'total']));
    let refreshed: HTMLOutputElement | undefined;
    const setters = createValueSetters(grid, {
      columns: [
        { id: 'qty', field: 'qty' },
        { id: 'price', field: 'price' },
      ],
      computed,
      onCellValueChanged: (e) => {
        if (refreshed)
          refreshed.value = `Recomputed: ${e.refreshedColumnIds.join(', ') || 'none'}`;
        if (e.refreshedColumnIds.length) {
          const row = grid.getRowNode(e.rowId)?.data;
          if (row)
            shown.set(e.rowId, {
              ...shown.get(e.rowId),
              ...computed.computeRow(row, e.refreshedColumnIds),
            });
        }
      },
    });
    const demo = mountGridDemo(target, {
      grid,
      label: 'Invoice',
      height: 240,
      selection: 'none',
      editable: ['qty', 'price'],
      createEditing: (g: GridApi<Line>) => {
        const inner = createCellEditing(g, {
          columns: [
            { id: 'qty', editable: true },
            { id: 'price', editable: true },
          ],
        });
        return {
          ...inner,
          stopEditing(cancel = false) {
            const state = inner.getEditingCell();
            if (cancel || !state) return inner.stopEditing(cancel);
            const text = state.value;
            inner.stopEditing(true);
            setters.setDataValue(
              state.rowId,
              state.columnId,
              Number(text),
              'edit',
            );
            demo.refresh();
            return true;
          },
        };
      },
    });
    refreshed = demo.output('Recomputed columns', '', 'Recomputed columns');
    demo.toggle('dependsOn declarations on', true, (on) => {
      computed.setEnabled(on);
    });
  },
} satisfies Example;
