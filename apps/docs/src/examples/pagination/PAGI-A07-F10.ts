import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A07-F10',
  title: 'External (Controlled) Pagination',
  description:
    'The host owns the page: it cancels the request and sets the state itself.',
  expected: 'The grid only moves when the host applies the page.',
  attributes: [['total-items', '95']],
  setup({ doc, element, log }) {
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
    element.addEventListener('war-before-change', (event: Event) => {
      event.preventDefault();
      const { page } = (event as CustomEvent<{ page: number }>).detail;
      log(`host applies page ${page}`);
      element.page = page;
      void element.updateComplete.then(show);
    });
  },
});
