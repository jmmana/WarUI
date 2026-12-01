import { createGrid, type WarQueryAst } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  stock: number;
  releasedAt: string;
}

const source = `const api = createGrid({ rows, columns, pipeline: { pageSize: 25 } });
api.on('queryChange', ({ ast }) => panel.textContent = JSON.stringify(ast));
api.setSort([{ columnId: 'price', direction: 'asc' }]);
const ast = api.getQueryAst(); // deep-frozen copy, ast.v === 1
api.setQueryAst({ ...ast, filter: { columnId: 'name', text: 'pen' } });`;

const LIMIT = 25;
const columnIds = ['name', 'category', 'price', 'stock', 'releasedAt'] as const;
const empty: WarQueryAst = {
  v: 1,
  sort: [],
  filter: null,
  page: { mode: 'offset', offset: 0, limit: LIMIT },
};

export default {
  featureId: 'GRID-A05-F01',
  title: 'Live query AST inspector',
  description:
    'Watch the versioned query AST update as you sort, filter and page a product grid.',
  expectedBehavior:
    'Clicking a column header adds a sort node, the filter input adds a filter node and the pager updates the page node. Reset restores the empty AST.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'getQueryAst',
      description: 'Returns a deep-frozen copy of the current query AST.',
    },
    {
      kind: 'Method',
      name: 'setQueryAst',
      description: 'Validates and applies an AST in one commit.',
    },
    {
      kind: 'Event',
      name: 'queryChange',
      description: 'Fires once per query change with the full AST.',
    },
    {
      kind: 'Type',
      name: 'WarQueryAst',
      description: 'Root node with the numeric version field v.',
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
    const grid = createGrid<Product>({
      batching: 'sync',
      rows: Array.from({ length: 200 }, (_, i) => ({
        id: i + 1,
        name: `Product ${i + 1}`,
        category: ['Tools', 'Toys', 'Books', 'Food'][i % 4] ?? '',
        price: 5 + (i % 25),
        stock: i % 10,
        releasedAt: `2024-01-${String(1 + (i % 28)).padStart(2, '0')}`,
      })),
      columns: columnIds.map((id) => ({ id, field: id })),
      getRowId: (row) => row.id,
      pipeline: { pageSize: LIMIT },
    });

    const filterInput = doc.createElement('input');
    filterInput.type = 'text';
    const filterLabel = doc.createElement('label');
    filterLabel.append('Filter name ', filterInput);
    const format = doc.createElement('select');
    format.add(new Option('compact', 'compact'));
    format.add(new Option('pretty', 'pretty'));
    const formatLabel = doc.createElement('label');
    formatLabel.append('JSON format ', format);
    const notes = doc.createElement('input');
    notes.type = 'checkbox';
    const notesLabel = doc.createElement('label');
    notesLabel.append(notes, ' Show node type annotations');
    const table = doc.createElement('table');
    table.setAttribute('aria-label', 'Products');
    const pageLabel = doc.createElement('span');
    const region = doc.createElement('div');
    region.setAttribute('role', 'region');
    region.setAttribute('aria-label', 'Query AST');
    region.setAttribute('aria-live', 'polite');
    region.tabIndex = 0;
    const pre = doc.createElement('pre');
    region.append(pre);
    const live = doc.createElement('p');
    live.setAttribute('role', 'status');
    live.setAttribute('aria-label', 'Query announcements');

    let ast = grid.getQueryAst();
    const renderPanel = () => {
      let text = JSON.stringify(ast, null, format.value === 'pretty' ? 2 : 0);
      if (notes.checked)
        text +=
          '\n// nodes: sort = SortNode[], filter = FilterNode | null, page = OffsetPage';
      pre.textContent = text;
    };
    const renderTable = () => {
      const head = doc.createElement('tr');
      for (const id of columnIds) {
        const th = doc.createElement('th');
        const sort = ast.sort.find((s) => s.columnId === id);
        th.setAttribute(
          'aria-sort',
          sort
            ? sort.direction === 'asc'
              ? 'ascending'
              : 'descending'
            : 'none',
        );
        const button = action(doc, id, () => {
          const current = grid.getQueryAst().sort[0];
          const next =
            current?.columnId !== id
              ? 'asc'
              : current.direction === 'asc'
                ? 'desc'
                : undefined;
          grid.setSort(next ? [{ columnId: id, direction: next }] : []);
        });
        button.setAttribute('aria-label', `Sort by ${id}`);
        th.append(button);
        head.append(th);
      }
      const body = grid.getVisibleRows().map((row) => {
        const tr = doc.createElement('tr');
        for (const id of columnIds) {
          const td = doc.createElement('td');
          td.textContent = String(row[id]);
          tr.append(td);
        }
        return tr;
      });
      table.replaceChildren(head, ...body);
      pageLabel.textContent = ` Page ${ast.page.offset / ast.page.limit + 1} `;
      const text = ast.filter?.text ?? '';
      if (filterInput.value !== text) filterInput.value = text;
    };
    let last = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const announce = () => {
      if (timer) return;
      const wait = Math.max(0, last + 1000 - Date.now());
      timer = setTimeout(() => {
        timer = undefined;
        last = Date.now();
        live.textContent = 'Query updated';
      }, wait);
    };
    grid.on('queryChange', (event) => {
      ast = event.ast;
      renderPanel();
      renderTable();
      announce();
    });
    const goTo = (index: number) =>
      grid.patchQuery({ page: { index: Math.max(0, index), size: LIMIT } });
    filterInput.addEventListener('input', () => {
      grid.patchQuery({
        filter: filterInput.value
          ? { columnId: 'name', text: filterInput.value }
          : null,
        page: { index: 0, size: LIMIT },
      });
    });
    format.addEventListener('change', renderPanel);
    notes.addEventListener('change', renderPanel);
    target.append(
      filterLabel,
      formatLabel,
      notesLabel,
      action(doc, 'Reset query', () => grid.setQueryAst(empty)),
      table,
      action(doc, 'Previous page', () =>
        goTo(ast.page.offset / ast.page.limit - 1),
      ),
      pageLabel,
      action(doc, 'Next page', () => {
        const index = ast.page.offset / ast.page.limit + 1;
        if (index * LIMIT < grid.getRowCount()) goTo(index);
      }),
      region,
      live,
    );
    renderPanel();
    renderTable();
  },
} satisfies Example;
