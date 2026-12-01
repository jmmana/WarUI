import { createGrid, type GridApi } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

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
  Array.from({ length: 6 }, (_, i) => ({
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
    const doc = target.ownerDocument;
    const toggle = doc.createElement('input');
    toggle.type = 'checkbox';
    toggle.checked = true;
    const toggleLabel = doc.createElement('label');
    toggleLabel.append(toggle, ' Use getRowId');
    const button = (label: string, run: () => void) => {
      const el = doc.createElement('button');
      el.type = 'button';
      el.textContent = label;
      el.addEventListener('click', run);
      return el;
    };
    const result = doc.createElement('p');
    result.setAttribute('role', 'status');
    result.setAttribute('aria-label', 'Identity result');
    const selection = doc.createElement('p');
    selection.setAttribute('role', 'status');
    selection.setAttribute('aria-label', 'Selection');
    const list = doc.createElement('ul');
    list.setAttribute('aria-label', 'Rows');

    let current = initial();
    let reversed = false;
    let grid: GridApi<Product>;
    const create = (data: Product[]) =>
      createGrid<Product>({
        batching: 'sync',
        development: false,
        rows: data,
        columns: [
          { id: 'sku', field: 'sku' },
          { id: 'name', field: 'name' },
        ],
        ...(toggle.checked && { getRowId: (row: Product) => row.sku }),
        onDuplicateRowId: (info) => {
          result.textContent = `onDuplicateRowId: ${info.id}`;
        },
      });
    const render = () => {
      const selected = grid.getState().selection.rowIds;
      selection.textContent = `Selected: ${selected.join(', ') || 'none'}`;
      list.replaceChildren(
        ...current.map((row, i) => {
          const id = toggle.checked ? row.sku : String(i);
          const node = grid.getRowNode(id);
          const li = doc.createElement('li');
          if (node?.data === row) {
            const box = doc.createElement('input');
            box.type = 'checkbox';
            box.checked = selected.includes(id);
            box.setAttribute('aria-label', `Select ${id}`);
            box.addEventListener('change', () => {
              const now = grid.getState().selection.rowIds;
              grid.setSelection(
                box.checked ? [...now, id] : now.filter((x) => x !== id),
              );
              render();
            });
            li.append(box, ` ${row.name} (id: ${node.id})`);
          } else li.append(`${row.name} (duplicate id ignored)`);
          return li;
        }),
      );
    };
    const rebuild = (preselect: boolean) => {
      grid?.dispose();
      grid = create(current);
      if (preselect)
        grid.setSelection(toggle.checked ? ['SKU-2', 'SKU-4'] : ['1', '3']);
      render();
    };
    toggle.addEventListener('change', () => {
      result.textContent = '';
      current = current.filter(
        (row, i) => current.findIndex((r) => r.sku === row.sku) === i,
      );
      rebuild(true);
    });
    const refetch = button('Refetch', () => {
      result.textContent = '';
      reversed = !reversed;
      current = current.map((row) => ({ ...row })).reverse();
      if (toggle.checked) {
        grid.setRows(current);
        render();
      } else rebuild(false);
    });
    const inject = button('Inject duplicate id', () => {
      if (!toggle.checked) {
        result.textContent = 'Enable getRowId first.';
        return;
      }
      result.textContent = '';
      current = [...current, { sku: 'SKU-1', name: 'Duplicate of SKU-1' }];
      grid.setRows(current);
      render();
    });
    target.append(toggleLabel, refetch, inject, result, selection, list);
    rebuild(true);
  },
} satisfies Example;
