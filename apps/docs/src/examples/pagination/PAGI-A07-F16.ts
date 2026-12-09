import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A07-F16',
  title: 'Coordination with Virtual Scrolling',
  description:
    'Large pages are handed to WarGrid, which renders only the visible rows.',
  expected: 'Count rows: far fewer than 1000 are in the DOM.',
  attributes: [
    ['total-items', '5000'],
    ['page-size', '1000'],
    ['show-info', true],
  ],
  setup({ doc, element, log, button }) {
    const rows = Array.from({ length: 5000 }, (_, i) => ({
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
    grid.setAttribute('height', '300');
    element.before(grid);
    const show = () => {
      const { page, pageSize } = element.getState();
      grid.rowData = rows.slice((page - 1) * pageSize, page * pageSize);
    };
    element.addEventListener('war-change', show);
    queueMicrotask(show);
    button('Count rendered rows', () =>
      log(`${grid.shadowRoot?.querySelectorAll('[role=row]').length} rows`),
    );
  },
});
