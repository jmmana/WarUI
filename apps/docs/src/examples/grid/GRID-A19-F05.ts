import { createGrid, createPagination } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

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
    const doc = target.ownerDocument;
    const grid = createGrid({
      batching: 'sync',
      rows: Array.from({ length: 100 }, (_, i) => ({ id: i + 1 })),
      columns: [{ id: 'id', field: 'id' }],
      getRowId: (row) => row.id,
    });
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-label', 'Pagination state');
    const log = doc.createElement('ul');
    log.setAttribute('role', 'log');
    log.setAttribute('aria-label', 'Event log');
    const show = () => {
      const s = pager.getState();
      status.textContent = `Page ${s.pageIndex + 1} of ${s.totalPages}, ${s.totalRows} rows`;
    };
    const pager = createPagination(grid, {
      pagination: true,
      paginationPageSize: 10,
      onPaginationStateChange: ({ previous, next, source: origin }) => {
        const item = doc.createElement('li');
        item.textContent = `${origin}: page ${previous.pageIndex + 1} -> ${next.pageIndex + 1}`;
        log.append(item);
        show();
      },
    });
    show();
    const toolbar = doc.createElement('nav');
    toolbar.setAttribute('aria-label', 'Custom pagination');
    toolbar.append(
      action(doc, 'First', () => pager.goToPage(0)),
      action(doc, 'Previous', () => pager.previous()),
      action(doc, 'Next', () => pager.next()),
      action(doc, 'Last', () => pager.goToPage(pager.getPageCount() - 1)),
      action(doc, 'Go to page 5', () => pager.goToPage(4)),
      action(doc, 'Clear event log', () => log.replaceChildren()),
    );
    target.append(toolbar, status, log);
    if (values.builtin === true) {
      const built = doc.createElement('nav');
      built.setAttribute('aria-label', 'Built-in pager');
      built.append(
        action(doc, 'Built-in next', () =>
          pager.goToPage(pager.getState().pageIndex + 1, 'ui'),
        ),
      );
      target.append(built);
    }
  },
} satisfies Example;
