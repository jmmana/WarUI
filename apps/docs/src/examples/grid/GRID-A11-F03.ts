import { createGrid, createMultiRowSelection } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const selection = createMultiRowSelection({
  getRowKeys: () => grid.getVisibleRows().map((row) => row.id),
});
selection.click(id, { shiftKey: event.shiftKey, ctrlKey: event.ctrlKey });`;

interface Invoice {
  id: string;
  customer: string;
  amount: number;
}

export default {
  featureId: 'GRID-A11-F03',
  title: 'Shift-click range selection',
  description:
    'Select a block of invoices between an anchor and a clicked row.',
  expectedBehavior:
    'Click sets the anchor. Shift+click selects the rows between anchor and target in the current order. A second Shift+click recomputes the range. Ctrl+Shift+click adds the range.',
  controls: [
    {
      name: 'anchor',
      label: 'Show anchor indicator',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'additive',
      label: 'Ctrl+Shift additive ranges',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'sort',
      label: 'Sort column',
      type: 'select',
      default: 'none',
      options: [
        { value: 'none', label: 'None' },
        { value: 'amount', label: 'Amount' },
        { value: 'customer', label: 'Customer' },
      ],
    },
  ],
  api: [
    { kind: 'Method', name: 'getSelectionAnchor' },
    { kind: 'Property', name: 'selectionAnchor', type: 'string' },
    { kind: 'Property', name: 'getRowKeys', type: '() => string[]' },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target, values) {
    const grid = createGrid<Invoice>({
      batching: 'sync',
      rows: Array.from({ length: 500 }, (_, i) => ({
        id: `INV-${String(i + 1).padStart(4, '0')}`,
        customer: `Customer ${(i * 37) % 200}`,
        amount: ((i * 53) % 997) + 10,
      })),
      columns: [
        { id: 'id', field: 'id', header: 'Invoice', width: 150 },
        { id: 'customer', field: 'customer', header: 'Customer', width: 200 },
        { id: 'amount', field: 'amount', header: 'Amount', width: 140 },
      ],
      getRowId: (row) => row.id,
      defaultColDef: { sortable: true },
    });
    if (values.sort !== 'none')
      grid.setSort([{ columnId: String(values.sort), direction: 'asc' }]);
    const selection = createMultiRowSelection({
      platform: 'auto',
      getRowKeys: () => grid.getVisibleRows().map((row) => row.id),
      onSelectionChange: () => paint(),
    });
    const demo = mountGridDemo(target, {
      grid,
      label: 'Invoices',
      selection: 'multiple',
      editable: [],
      isRowSelected: (id) => selection.isSelected(id),
      rowClass: (row) =>
        values.anchor && selection.getSelectionAnchor() === row.id
          ? 'wgd-anchor'
          : undefined,
      onRowActivate: (id, _row, event) => {
        const shift = event.shiftKey;
        const ctrl = shift && !values.additive ? false : event.ctrlKey;
        const meta = shift && !values.additive ? false : event.metaKey;
        const changed = selection.click(id, {
          shiftKey: shift,
          ctrlKey: ctrl,
          metaKey: meta,
        });
        if (!changed) paint();
      },
    });
    const status = demo.output('Selection', '0 rows selected', 'Selected rows');
    function paint() {
      status.value = `${selection.getSelectedCount()} rows selected`;
      demo.refresh();
    }
    demo.view.gridElement.addEventListener('mousedown', (event) => {
      if (event.shiftKey) event.preventDefault();
    });
    demo.button('Clear selection', () => {
      selection.clear();
      paint();
    });
  },
} satisfies Example;
