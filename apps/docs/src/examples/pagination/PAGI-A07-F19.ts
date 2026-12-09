import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A07-F19',
  title: 'Pagination State Persistence and URL Sync',
  description: 'The grid view survives reloads and can be shared by URL.',
  expected: 'Change page, then reload the browser.',
  attributes: [
    ['total-items', '95'],
    ['show-page-size-selector', true],
    ['url-sync', true],
    ['page-param', 'gridPage'],
    ['page-size-param', 'gridSize'],
    ['persist-key', 'war-docs-pagination-grid'],
  ],
  events: ['war-restored', 'war-change'],
  setup({ doc, element }) {
    const rows = Array.from({ length: 95 }, (_, i) => ({
      id: String(i + 1),
      name: `Product ${(i * 37) % 95}`,
      price: (i * 13) % 100,
    }));
    const grid = doc.createElement('war-grid') as HTMLElement & {
      columns: unknown;
      rowData: unknown;
    };
    grid.columns = [
      { id: 'id', field: 'id' },
      { id: 'name', field: 'name' },
      { id: 'price', field: 'price' },
    ];
    element.before(grid);
    const show = () => {
      const { page, pageSize } = element.getState();
      grid.rowData = rows.slice((page - 1) * pageSize, page * pageSize);
    };
    element.addEventListener('war-change', show);
    queueMicrotask(show);
  },
});
