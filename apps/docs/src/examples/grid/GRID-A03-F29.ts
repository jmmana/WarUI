import { createGrid, enhanceTable } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

// The published static table that the feature enhances.
const published = `<table>
  <caption>Price list</caption>
  <thead><tr><th>Item</th><th>Price</th></tr></thead>
  <tbody>
    <tr><td><b>Pen</b> <i>(<img alt="">)</i></td><td>2</td></tr>
    <tr><td>Ink</td><td>9</td></tr>
    <tr><td>Paper</td><td>4</td></tr>
  </tbody>
</table>`;

const source = `const enhanced = enhanceTable(document.querySelector('table'), {
  attributeMap: { 'data-sku': 'sku' },
  onEnhanced: (data) => renderGrid(data.headers, data.rows),
});
enhanced.restore(); // original table returns to the same place`;

export default {
  featureId: 'GRID-A03-F29',
  title: 'Enhance a static HTML table',
  description:
    'Turn a published table into sortable grid data, and put it back.',
  expectedBehavior:
    'Headers and body text import in table order, markup imports as text, and restore returns the table to its position.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'enhanceTable',
      description: 'Reads a table and swaps in a host.',
    },
    {
      kind: 'Property',
      name: 'attributeMap',
      description: 'Allowlisted data attributes to import.',
    },
    {
      kind: 'Method',
      name: 'restore',
      description: 'Returns the original table.',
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
    interface Price {
      id: string;
      item: string;
      price: number;
    }
    const grid = createGrid<Price>({
      batching: 'sync',
      getRowId: (r) => r.id,
      defaultColDef: { sortable: true },
      rows: [],
      columns: [
        { id: 'item', field: 'item', header: 'Item', width: 220 },
        { id: 'price', field: 'price', header: 'Price' },
      ],
    });
    const demo = mountGridDemo(target, {
      grid,
      label: 'Price list',
      height: 220,
      emptyText: 'Press "Enhance table" to import the static table',
    });
    const wrap = target.ownerDocument.createElement('div');
    wrap.innerHTML = published;
    demo.box('Static source').append(wrap);
    const status = demo.output('Enhancement status', '', 'Result');
    let enhanced: ReturnType<typeof enhanceTable> | undefined;
    let sortedAsc = true;
    const sort = () =>
      grid.setSort([
        { columnId: 'price', direction: sortedAsc ? 'asc' : 'desc' },
      ]);
    demo.button('Enhance table', () => {
      if (enhanced?.enhanced) return;
      const table = wrap.querySelector('table');
      if (!table) return;
      enhanced = enhanceTable(table);
      enhanced.host.textContent = 'Replaced by the grid above.';
      grid.setRows(
        enhanced.data.rows.map((r) => ({
          id: r.id,
          item: r.cells[0] ?? '',
          price: Number(r.cells[1]),
        })),
      );
      sort();
      demo.refresh();
      status.value = `Enhanced: ${enhanced.data.rows.length} rows`;
    });
    demo.button('Sort by price', () => {
      sortedAsc = !sortedAsc;
      sort();
      status.value = sortedAsc ? 'Sorted ascending' : 'Sorted descending';
    });
    demo.button('Restore static table', () => {
      enhanced?.restore();
      grid.setRows([]);
      demo.refresh();
      status.value = 'Static table restored';
    });
  },
} satisfies Example;
