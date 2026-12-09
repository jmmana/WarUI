import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A07-F07',
  title: 'Client Pagination Combined with Sorting',
  description: 'Sort the whole data set, then slice the page.',
  expected: 'Sorting by price reorders all 95 rows, not only the page.',
  attributes: [
    ['total-items', '95'],
    ['show-info', true],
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
    button('Sort by price', () => {
      view = [...rows].sort((a, b) => a.price - b.price);
      element.page = 1;
      show();
    });
  },
});
