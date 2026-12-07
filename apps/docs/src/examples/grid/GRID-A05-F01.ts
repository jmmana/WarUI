import { createGrid, type WarQueryAst } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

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
      defaultColDef: { sortable: true },
      pipeline: { pageSize: LIMIT },
    });

    const demo = mountGridDemo(target, {
      grid,
      label: 'Products',
      selection: 'none',
      editable: [],
      height: 360,
    });
    const filterInput = demo.input(
      'Filter name',
      { type: 'text' },
      (text) => {
        grid.patchQuery({
          filter: text ? { columnId: 'name', text } : null,
          page: { index: 0, size: LIMIT },
        });
      },
    );
    const format = demo.select(
      'JSON format',
      [
        ['compact', 'compact'],
        ['pretty', 'pretty'],
      ],
      () => renderPanel(),
    );
    const notes = demo.toggle('Show node type annotations', false, () =>
      renderPanel(),
    );
    const goTo = (index: number) =>
      grid.patchQuery({ page: { index: Math.max(0, index), size: LIMIT } });
    let ast = grid.getQueryAst();
    demo.button('Reset query', () => grid.setQueryAst(empty));
    demo.button('Previous page', () =>
      goTo(ast.page.offset / ast.page.limit - 1),
    );
    const pageLabel = demo.stat('Page', '1');
    demo.button('Next page', () => {
      const index = ast.page.offset / ast.page.limit + 1;
      if (index * LIMIT < grid.getRowCount()) goTo(index);
    });
    const region = demo.code('Query AST');
    region.setAttribute('role', 'region');
    region.setAttribute('aria-live', 'polite');
    const live = demo.output('Query announcements', '', 'Announcements');

    const renderPanel = () => {
      let text = JSON.stringify(ast, null, format.value === 'pretty' ? 2 : 0);
      if (notes.checked)
        text +=
          '\n// nodes: sort = SortNode[], filter = FilterNode | null, page = OffsetPage';
      region.textContent = text;
    };
    let last = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const announce = () => {
      if (timer) return;
      const wait = Math.max(0, last + 1000 - Date.now());
      timer = setTimeout(() => {
        timer = undefined;
        last = Date.now();
        live.value = 'Query updated';
      }, wait);
    };
    grid.on('queryChange', (event) => {
      ast = event.ast;
      renderPanel();
      pageLabel.set(String(ast.page.offset / ast.page.limit + 1));
      const text = ast.filter?.text ?? '';
      if (filterInput.value !== text) filterInput.value = text;
      announce();
    });
    renderPanel();
  },
} satisfies Example;
