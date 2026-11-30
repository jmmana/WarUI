import { createGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

const source = `const api = createGrid({ rows, columns, getRowId: row => row.sku });
api.setSelection(['SKU-02']);
api.setRows(rows.map(row => ({ ...row })));
console.log(api.getRowById('SKU-02')?.data);`;
const original = Array.from({ length: 30 }, (_, i) => ({
  sku: `SKU-${String(i + 1).padStart(2, '0')}`,
  label: `Product ${i + 1}`,
}));

export default {
  featureId: 'GRID-A01-F06',
  title: 'Stable row identity',
  description:
    'Refresh and reorder product objects while keeping stable selected row IDs.',
  expectedBehavior:
    'Stable IDs preserve selection and focus through refresh. Index fallback tracks positions. A duplicate leaves the prior rows intact.',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'getRowId',
      description: 'Supplies a reusable logical ID, coerced to a string.',
    },
    {
      kind: 'Method',
      name: 'getRowById',
      description: 'Looks up a row node by ID in constant time.',
    },
    {
      kind: 'Method',
      name: 'getRowIndex',
      description: 'Returns the row’s source index or -1.',
    },
    {
      kind: 'Error',
      name: 'DuplicateRowIdError',
      description: 'Rejects a duplicate without replacing the previous rows.',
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
    const doc = target.ownerDocument;
    const stable = doc.createElement('input');
    stable.type = 'checkbox';
    stable.checked = true;
    const toggle = doc.createElement('label');
    toggle.append(stable, ' Use stable SKU');
    const progress = doc.createElement('output');
    progress.setAttribute('aria-label', 'Identity result');
    const list = doc.createElement('ol');
    list.setAttribute('aria-label', 'Products by source position');
    let input = original;
    const create = () => {
      const api = createGrid({
        batching: 'sync',
        rows: input,
        columns: [{ id: 'sku', field: 'sku' }],
        ...(stable.checked && {
          getRowId: (row: (typeof original)[number]) => row.sku,
        }),
        development: true,
        onWarning: (warning) => {
          progress.value = warning;
        },
      });
      api.setSelection(stable.checked ? ['SKU-02', 'SKU-04'] : ['1', '3']);
      return api;
    };
    let api = create();
    const renderRows = (restore = false) => {
      const state = api.getState();
      let returnFocus: HTMLButtonElement | undefined;
      list.replaceChildren(
        ...state.rows.map((row, index) => {
          const id = stable.checked ? row.sku : String(index);
          const item = doc.createElement('li');
          const selected = state.selection.rowIds.includes(id);
          const button = action(
            doc,
            row.sku + (selected ? ' (selected)' : ''),
            () => {
              const ids = api.getState().selection.rowIds;
              api.setSelection(
                selected ? ids.filter((key) => key !== id) : [...ids, id],
              );
              renderRows(true);
            },
          );
          button.setAttribute('aria-pressed', String(selected));
          button.addEventListener('focus', () => api.focusCell(id, 'sku'));
          if (id === state.focusedCell?.rowId) returnFocus = button;
          item.append(button);
          return item;
        }),
      );
      if (restore) returnFocus?.focus();
    };
    const replace = (candidate: typeof original) => {
      try {
        api.setRows(candidate);
        input = candidate;
        progress.value = `Updated ${api.getRowCount()} rows`;
        renderRows(true);
      } catch (error) {
        progress.value =
          error instanceof Error
            ? error.name + ': ' + error.message
            : String(error);
      }
    };
    stable.addEventListener('change', () => {
      api.dispose();
      progress.value = stable.checked ? 'Stable SKU identity enabled' : '';
      api = create();
      renderRows();
    });
    target.append(
      toggle,
      action(doc, 'Refresh data', () =>
        replace(input.map((row) => ({ ...row }))),
      ),
      action(doc, 'Shuffle source order', () =>
        replace([...input.slice(1), ...input.slice(0, 1)]),
      ),
      action(doc, 'Inject duplicate ID', () =>
        replace([...input, { ...input[0]! }]),
      ),
      progress,
      list,
    );
    renderRows();
  },
} satisfies Example;
