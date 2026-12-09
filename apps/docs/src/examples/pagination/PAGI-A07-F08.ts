import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A07-F08',
  title: 'Client Pagination Combined with Filtering',
  description: 'Filtering updates the total and returns to page 1.',
  expected: 'The summary says how many rows were filtered from.',
  attributes: [
    ['total-items', '95'],
    ['show-info', true],
    ['unfiltered-total-items', '95'],
  ],
  setup({ doc, element, button }) {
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
    let view = [...rows];
    const show = () => {
      const { page, pageSize } = element.getState();
      grid.rowData = view.slice((page - 1) * pageSize, page * pageSize);
    };
    element.addEventListener('war-change', show);
    queueMicrotask(show);
    button('Price under 20', () => {
      view = rows.filter((row) => row.price < 20);
      element.totalItems = view.length;
      element.page = 1;
      show();
    });
    button('Clear filter', () => {
      view = [...rows];
      element.totalItems = view.length;
      show();
    });
  },
});
