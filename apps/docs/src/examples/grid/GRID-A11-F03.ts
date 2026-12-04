import { createGrid, createMultiRowSelection } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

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
    const doc = target.ownerDocument;
    const grid = createGrid<Invoice>({
      batching: 'sync',
      rows: Array.from({ length: 200 }, (_, i) => ({
        id: `INV-${String(i + 1).padStart(4, '0')}`,
        customer: `Customer ${(i * 37) % 200}`,
        amount: ((i * 53) % 997) + 10,
      })),
      columns: [
        { id: 'id', field: 'id' },
        { id: 'customer', field: 'customer' },
        { id: 'amount', field: 'amount' },
      ],
      getRowId: (row) => row.id,
    });
    if (values.sort !== 'none')
      grid.setSort([{ columnId: String(values.sort), direction: 'asc' }]);
    const selection = createMultiRowSelection({
      platform: 'auto',
      getRowKeys: () => grid.getVisibleRows().map((row) => row.id),
      onSelectionChange: () => paint(),
    });
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-label', 'Selection');
    const box = doc.createElement('div');
    box.setAttribute('role', 'grid');
    box.setAttribute('aria-label', 'Invoices');
    box.setAttribute('aria-multiselectable', 'true');
    box.style.cssText = 'max-height:300px;overflow:auto';
    function paint() {
      const head = doc.createElement('div');
      head.setAttribute('role', 'row');
      for (const name of ['Invoice', 'Customer', 'Amount']) {
        const cell = doc.createElement('span');
        cell.setAttribute('role', 'columnheader');
        cell.textContent = name;
        cell.style.cssText = 'display:inline-block;width:8rem';
        head.append(cell);
      }
      const anchor = selection.getSelectionAnchor();
      const rows = grid.getVisibleRows().map((row) => {
        const line = doc.createElement('div');
        line.setAttribute('role', 'row');
        line.dataset.key = row.id;
        line.setAttribute(
          'aria-selected',
          String(selection.isSelected(row.id)),
        );
        line.style.cssText = selection.isSelected(row.id)
          ? 'background:#cde'
          : '';
        if (values.anchor && anchor === row.id)
          line.style.boxShadow = 'inset 3px 0 0 #36c';
        for (const text of [row.id, row.customer, String(row.amount)]) {
          const cell = doc.createElement('span');
          cell.setAttribute('role', 'gridcell');
          cell.textContent = text;
          cell.style.cssText = 'display:inline-block;width:8rem';
          line.append(cell);
        }
        return line;
      });
      box.replaceChildren(head, ...rows);
      const n = selection.getSelectedCount();
      status.textContent = `${n} rows selected`;
    }
    box.addEventListener('mousedown', (event) => {
      if (event.shiftKey) event.preventDefault();
    });
    box.addEventListener('click', (event) => {
      const row = (event.target as Element).closest<HTMLElement>(
        '[role=row][data-key]',
      );
      const key = row?.dataset.key;
      if (!key) return;
      const ctrl = event.shiftKey && !values.additive ? false : event.ctrlKey;
      const meta = event.shiftKey && !values.additive ? false : event.metaKey;
      const changed = selection.click(key, {
        shiftKey: event.shiftKey,
        ctrlKey: ctrl,
        metaKey: meta,
      });
      if (!changed) paint();
    });
    paint();
    target.append(status, box);
  },
} satisfies Example;
