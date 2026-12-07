import { createCellEditing, createGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const editing = createCellEditing(grid, {
  editMode: 'cell',
  columns: [{ id: 'name', editable: true }],
  onCellValueChanged: (event) => console.log(event),
});
editing.startEditing('1', 'name');
editing.stopEditing();`;

interface Product {
  id: number;
  name: string;
  sku: string;
  stock: number;
}

export default {
  featureId: 'GRID-A14-F01',
  title: 'Inline cell editing basics',
  description: 'Edit one cell in place, then commit or cancel the change.',
  expectedBehavior:
    'Double-click, Enter or F2 opens an editor. Enter or blur commits and logs onCellValueChanged. Escape restores the value. SKU never opens an editor.',
  controls: [
    {
      name: 'editableName',
      label: 'Name editable',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'editableSku',
      label: 'SKU editable',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'editableStock',
      label: 'Stock editable',
      type: 'checkbox',
      default: true,
    },
  ],
  api: [
    {
      kind: 'Method',
      name: 'startEditing',
      description: 'Opens an editor in a cell.',
    },
    {
      kind: 'Method',
      name: 'stopEditing',
      description: 'Commits or cancels the edit.',
    },
    {
      kind: 'Method',
      name: 'isEditing',
      description: 'True while an editor is open.',
    },
    {
      kind: 'Method',
      name: 'getEditingCell',
      description: 'The cell being edited.',
    },
    {
      kind: 'Event',
      name: 'onCellValueChanged',
      description: 'Fires when a committed value differs.',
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
    const headers = { name: 'Name', sku: 'SKU', stock: 'Stock' } as const;
    const ids = ['name', 'sku', 'stock'] as const;
    const api = createGrid<Product>({
      batching: 'sync',
      rows: Array.from({ length: 500 }, (_, i) => ({
        id: i + 1,
        name: `Product ${i + 1}`,
        sku: `SKU-${String(i + 1).padStart(3, '0')}`,
        stock: i % 10,
      })),
      columns: ids.map((id) => ({
        id,
        field: id,
        header: headers[id],
        width: 180,
      })),
      getRowId: (r) => r.id,
      defaultColDef: { sortable: true },
    });
    const demo = mountGridDemo(target, {
      grid: api,
      label: 'Products',
      selection: 'none',
      editable: [...ids],
      createEditing: (grid) =>
        createCellEditing(grid, {
          editMode: 'cell',
          columns: [
            { id: 'name', editable: values.editableName === true },
            { id: 'sku', editable: values.editableSku === true },
            { id: 'stock', editable: values.editableStock === true },
          ],
          onEditingChanged: (e) => {
            status.value = e.editing
              ? `Editing ${headers[e.cell.columnId as (typeof ids)[number]] ?? e.cell.columnId}`
              : 'Not editing';
          },
          onCellValueChanged(e) {
            log.add(
              `onCellValueChanged row ${e.rowId} ${e.columnId}: ${JSON.stringify(e.oldValue)} -> ${JSON.stringify(e.newValue)}`,
            );
          },
        }),
    });
    const status = demo.output('Edit status', 'Not editing', 'Edit status');
    const log = demo.log('Event log', 'Event log');
    demo.button('Start editing focused cell', () => {
      const cell = demo.view.getActiveCell();
      if (cell) demo.view.startEditing(cell.rowId, cell.columnId);
    });
    demo.button('Stop editing (commit)', () => demo.view.stopEditing(false));
    demo.button('Stop editing (cancel)', () => demo.view.stopEditing(true));
  },
} satisfies Example;
