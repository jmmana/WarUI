import { createGrid, createRowTransactions } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

interface Item {
  id: string;
  name: string;
}

const source = `const tx = createRowTransactions(grid, {
  getRowId: (r) => r.id,
  onTransactionApplied: (result) => console.log(result.summary),
});
tx.applyTransaction({ remove: [{ id: 'i1' }], update: [{ id: 'i2', name: 'Two' }], add: [{ id: 'new', name: 'New' }] });`;

export default {
  featureId: 'GRID-A03-F19',
  title: 'Mixed transactions and result reporting',
  description:
    'One transaction combines remove, update and add, applied in one render with a full result.',
  expectedBehavior:
    'All operations apply in one render. The inspector lists added, updated, removed, missing and rejected items. Invalid entries do not block valid ones.',
  controls: [
    {
      name: 'invalid',
      label: 'Include an invalid entry',
      type: 'checkbox',
      default: false,
    },
  ],
  api: [
    {
      kind: 'Method',
      name: 'applyTransaction',
      description: 'Applies remove, then update, then add.',
    },
    {
      kind: 'Event',
      name: 'onTransactionApplied',
      description: 'Fires once with the full result.',
    },
    {
      kind: 'Property',
      name: 'rejected',
      description: 'Entries refused with a reason.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target, values) {
    const grid = createGrid<Item>({
      batching: 'sync',
      development: false,
      rows: Array.from({ length: 100 }, (_, i) => ({
        id: `i${i + 1}`,
        name: `Item ${i + 1}`,
      })),
      columns: [
        { id: 'id', field: 'id', header: 'Id', width: 120 },
        { id: 'name', field: 'name', header: 'Name', width: 240 },
      ],
      getRowId: (r) => r.id,
      defaultColDef: { sortable: true },
    });
    const demo = mountGridDemo(target, {
      grid,
      label: 'Items',
      selection: 'none',
      editable: [],
      height: 260,
    });
    const count = demo.output('Row count', '', 'Counts');
    const result = demo.output('Transaction result', '', 'Result');
    const announce = demo.output('Announcement', '', 'Summary');
    let renders = 0;
    const renderCount = demo.output('Render count', '', 'Renders');
    grid.subscribe(
      (s) => s.rows,
      () => {
        renders += 1;
      },
    );
    const tx = createRowTransactions(grid, {
      getRowId: (r) => r.id,
      onSummary: (s) => {
        announce.value = s;
      },
      onTransactionApplied: (r) => {
        result.value =
          `added ${r.add.length}, updated ${r.update.length}, removed ${r.remove.length}, ` +
          `missing ${r.missing.length}, rejected ${r.rejected.length}`;
      },
    });
    const editor = demo.root.ownerDocument.createElement('textarea');
    editor.rows = 6;
    editor.setAttribute('aria-label', 'Transaction JSON');
    editor.style.cssText = 'width:100%;font-family:monospace';
    editor.value = JSON.stringify(
      {
        remove: [{ id: 'i1' }, { id: 'ghost' }],
        update: [{ id: 'i2', name: 'Updated' }],
        add: [
          { id: 'n1', name: 'New' },
          { id: 'i3', name: 'Duplicate' },
        ],
      },
      null,
      2,
    );
    demo.box('Transaction').append(editor);
    const show = () => {
      count.value = `Rows: ${grid.getState().rows.length}`;
      renderCount.value = `Renders: ${renders}`;
      demo.refresh();
    };
    demo.button('Apply', () => {
      announce.value = '';
      try {
        const parsed = JSON.parse(editor.value) as Parameters<
          typeof tx.applyTransaction
        >[0];
        const input =
          values['invalid'] === true
            ? {
                ...parsed,
                add: [...(parsed.add ?? []), null as unknown as Item],
              }
            : parsed;
        tx.applyTransaction(input);
      } catch (error) {
        result.value = `Invalid transaction: ${error instanceof Error ? error.message : 'error'}`;
      }
      show();
    });
    show();
  },
} satisfies Example;
