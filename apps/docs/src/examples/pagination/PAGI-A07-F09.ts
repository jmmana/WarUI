import { paginationFeature } from '../../lib/pagination-feature-example.js';

export default paginationFeature({
  id: 'PAGI-A07-F09',
  title: 'Server-Side Pagination with Async Data Source',
  description: 'An async data source answers each page for the grid.',
  expected: 'Rows appear after the simulated delay.',
  attributes: [['show-info', true]],
  events: ['war-load'],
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
    let sort = 'id';
    let max = 100;
    element.addEventListener('war-loaded', (event: Event) => {
      grid.rowData = (event as CustomEvent<{ items: unknown[] }>).detail.items;
    });
    element.dataSource = async ({
      page,
      pageSize,
    }: {
      page: number;
      pageSize: number;
    }) => {
      await new Promise((done) => setTimeout(done, 300));
      const found = rows
        .filter((row) => row.price < max)
        .sort((a, b) => (sort === 'price' ? a.price - b.price : 0));
      log(`server: page ${page}, sort=${sort}, price<${max}`);
      return {
        items: found.slice((page - 1) * pageSize, page * pageSize),
        total: found.length,
      };
    };
  },
});
