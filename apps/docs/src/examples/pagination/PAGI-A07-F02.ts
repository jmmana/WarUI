import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A07-F02',
  title: 'Page Size Selector Synchronized with Grid',
  description: 'The selector changes how many rows the grid receives.',
  expected: 'Choosing 20 shows twenty rows.',
  attributes: [
    ['total-items', '95'],
    ['show-info', true],
    ['show-page-size-selector', true],
  ],
  events: ['war-page-size-change'],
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
