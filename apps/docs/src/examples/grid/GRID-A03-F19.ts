import { createGrid, createRowTransactions } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

interface Item {
  id: string;
  name: string;
}

const make = <K extends keyof HTMLElementTagNameMap>(
  doc: Document,
  tag: K,
  text = '',
  label?: string,
) => {
  const el = doc.createElement(tag);
  if (text) el.textContent = text;
  if (label) el.setAttribute('aria-label', label);
  return el;
};
const status = (doc: Document, label: string) => {
  const p = make(doc, 'p', '', label);
  p.setAttribute('role', 'status');
  return p;
};
const btn = (doc: Document, label: string, run: () => void) => {
  const b = make(doc, 'button', label);
  b.type = 'button';
  b.addEventListener('click', run);
  return b;
};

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
    const doc = target.ownerDocument;
    const grid = createGrid<Item>({
      batching: 'sync',
      development: false,
      rows: Array.from({ length: 100 }, (_, i) => ({
        id: `i${i + 1}`,
        name: `Item ${i + 1}`,
      })),
      columns: [{ id: 'name', field: 'name' }],
      getRowId: (r) => r.id,
    });
    const count = status(doc, 'Row count');
    const result = status(doc, 'Transaction result');
    const announce = status(doc, 'Announcement');
    announce.setAttribute('aria-live', 'polite');
    let renders = 0;
    const renderCount = status(doc, 'Render count');
    grid.subscribe(
      (s) => s.rows,
      () => {
        renders += 1;
      },
    );
    const tx = createRowTransactions(grid, {
      getRowId: (r) => r.id,
      onSummary: (s) => {
        announce.textContent = s;
      },
      onTransactionApplied: (r) => {
        result.textContent =
          `added ${r.add.length}, updated ${r.update.length}, removed ${r.remove.length}, ` +
          `missing ${r.missing.length}, rejected ${r.rejected.length}`;
      },
    });
    const editor = make(doc, 'textarea', '', 'Transaction JSON');
    editor.rows = 6;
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
    const show = () => {
      count.textContent = `Rows: ${grid.getState().rows.length}`;
      renderCount.textContent = `Renders: ${renders}`;
    };
    target.append(
      editor,
      btn(doc, 'Apply', () => {
        announce.textContent = '';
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
          result.textContent = `Invalid transaction: ${error instanceof Error ? error.message : 'error'}`;
        }
        show();
      }),
      count,
      renderCount,
      result,
      announce,
    );
    show();
  },
} satisfies Example;
