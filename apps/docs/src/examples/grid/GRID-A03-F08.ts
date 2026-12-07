import { createGrid, type GridApi } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

interface Product {
  sku: string;
  name: string;
}

const source = `const api = createGrid({
  rows, columns,
  getRowId: (row) => row.sku,
  onDuplicateRowId: ({ id, index, firstIndex }) => report(id),
});
api.getRowNode('SKU-2')?.id; // 'SKU-2'
api.setRows(refetchedRows); // selection stays on SKU-2`;

const initial = (): Product[] =>
  Array.from({ length: 500 }, (_, i) => ({
    sku: `SKU-${i + 1}`,
    name: `Product ${i + 1}`,
  }));

export default {
  featureId: 'GRID-A03-F08',
  title: 'Stable row identity with getRowId',
  description:
    'getRowId gives each row an application-defined identity that survives refetches, new object instances and reordering.',
  expectedBehavior:
    'With getRowId enabled, a refetch keeps the same rows selected and the ids unchanged. With it disabled, a refetch rebinds the data, generated ids restart and the selection is cleared. A duplicate id raises onDuplicateRowId and the first occurrence wins.',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'getRowId',
      description:
        'Returns the identity of a row. Numbers are coerced to strings.',
    },
    {
      kind: 'Method',
      name: 'getRowNode',
      description: 'Returns the row node for an id in constant time.',
    },
    {
      kind: 'Option',
      name: 'onDuplicateRowId',
      description: 'Reports repeated ids. The first occurrence wins.',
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
    let current = initial();
    let useRowId = true;
    let grid: GridApi<Product>;
    const create = (data: Product[]) =>
      createGrid<Product>({
        batching: 'sync',
        development: false,
        rows: data,
        columns: [
          { id: 'sku', field: 'sku', header: 'Sku', width: 140 },
          { id: 'name', field: 'name', header: 'Name', width: 280 },
        ],
        defaultColDef: { sortable: true },
        ...(useRowId && { getRowId: (row: Product) => row.sku }),
        onDuplicateRowId: (info) => {
          result.value = `onDuplicateRowId: ${info.id}`;
        },
      });
    grid = create(current);
    const demo = mountGridDemo(target, {
      grid,
      label: 'Products',
      height: 300,
      rowId: (row, index) => (useRowId ? row.sku : String(index)),
    });
    const selection = demo.output('Selection', 'Selected: none', 'Selection');
    const result = demo.output('Identity result', '', 'Identity result');
    const sync = () => {
      const selected = grid.getState().selection.rowIds;
      selection.value = `Selected: ${selected.join(', ') || 'none'}`;
    };
    const rebuild = (preselect: boolean) => {
      grid.dispose();
      grid = create(current);
      if (preselect)
        grid.setSelection(useRowId ? ['SKU-2', 'SKU-4'] : ['1', '3']);
      demo.setGrid(grid);
      grid.subscribe((s) => s.selection, sync);
      sync();
    };
    demo.toggle('Use getRowId', true, (on) => {
      useRowId = on;
      result.value = '';
      current = current.filter(
        (row, i) => current.findIndex((r) => r.sku === row.sku) === i,
      );
      rebuild(true);
    });
    demo.button('Refetch', () => {
      result.value = '';
      const copy = current.map((row) => ({ ...row }));
      current = [...copy.slice(0, 6).reverse(), ...copy.slice(6)];
      if (useRowId) grid.setRows(current);
      else rebuild(false);
    });
    demo.button('Inject duplicate id', () => {
      if (!useRowId) {
        result.value = 'Enable getRowId first.';
        return;
      }
      result.value = '';
      current = [...current, { sku: 'SKU-1', name: 'Duplicate of SKU-1' }];
      grid.setRows(current);
    });
    rebuild(true);
  },
} satisfies Example;
