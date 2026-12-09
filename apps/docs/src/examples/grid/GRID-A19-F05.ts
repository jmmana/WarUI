import { createGrid, createPagination } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const pager = createPagination(grid, {
  pagination: true,
  onPaginationStateChange: ({ previous, next, source }) => log(source, previous, next),
});
pager.goToPage(4);
pager.getState(); // { pageIndex, pageSize, totalRows, totalPages }`;

export default {
  featureId: 'GRID-A19-F05',
  title: 'Programmatic pagination API',
  description:
    'Read and control pagination from application code with state and events.',
  expectedBehavior:
    'External buttons move the grid between pages and the log lists each change with its source.',
  controls: [
    {
      name: 'builtin',
      label: 'Show built-in pager',
      type: 'checkbox',
      default: false,
    },
  ],
  api: [
    { kind: 'Method', name: 'getState', description: 'Frozen state snapshot' },
    { kind: 'Method', name: 'goToPage', description: 'Zero-based, clamped' },
    { kind: 'Method', name: 'next', description: 'Next page' },
    { kind: 'Method', name: 'previous', description: 'Previous page' },
    { kind: 'Method', name: 'setPageSize', description: 'Change page size' },
    {
      kind: 'Property',
      name: 'onPaginationStateChange',
      description: 'previous, next and source',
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
    const grid = createGrid({
      batching: 'sync',
      rows: Array.from({ length: 500 }, (_, i) => ({ id: i + 1 })),
      columns: [{ id: 'id', field: 'id', header: 'Id', width: 200 }],
      getRowId: (row) => row.id,
    });
    const demo = mountGridDemo(target, {
      grid,
      label: 'Paged rows',
      selection: 'none',
      editable: [],
      height: 300,
    });
    const status = demo.output('Pagination state', '', 'Pagination state');
    const log = demo.log('Event log', 'Event log');
    const show = () => {
      const s = pager.getState();
      status.value = `Page ${s.pageIndex + 1} of ${s.totalPages}, ${s.totalRows} rows`;
      demo.refresh();
    };
    const pager = createPagination(grid, {
      pagination: true,
      paginationPageSize: 50,
      onPaginationStateChange: ({ previous, next, source: origin }) => {
        log.add(
          `${origin}: page ${previous.pageIndex + 1} -> ${next.pageIndex + 1}`,
        );
        show();
      },
    });
    show();
    demo.button('First', () => pager.goToPage(0));
    demo.button('Previous', () => pager.previous());
    demo.button('Next', () => pager.next());
    demo.button('Last', () => pager.goToPage(pager.getPageCount() - 1));
    demo.button('Go to page 5', () => pager.goToPage(4));
    demo.button('Clear event log', () => log.clear());
    if (values.builtin === true)
      demo.button('Built-in next', () =>
        pager.goToPage(pager.getState().pageIndex + 1, 'ui'),
      );
  },
} satisfies Example;
