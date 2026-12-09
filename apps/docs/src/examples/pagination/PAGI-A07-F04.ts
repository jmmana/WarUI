import { paginationFeature } from '../../lib/pagination-feature-example.js';

const PAGE_ITEMS = Array.from({ length: 95 }, (_, i) => `Record ${i + 1}`);

export default paginationFeature({
  id: 'PAGI-A07-F04',
  title: 'Binding to Plain Tables and Lists via Data Adapter',
  description: 'A data source feeds a plain list from loaded events.',
  expected: 'The list shows the items of each response.',
  attributes: [
    ['total-items', '95'],
    ['show-info', true],
  ],
  events: ['war-load'],
  setup({ doc, element }) {
    const list = doc.createElement('ul');
    element.before(list);
    element.addEventListener('war-loaded', (event: Event) => {
      const items = (event as CustomEvent<{ items: string[] }>).detail.items;
      list.replaceChildren(
        ...items.map((text) =>
          Object.assign(doc.createElement('li'), { textContent: text }),
        ),
      );
    });
    element.dataSource = async ({
      page,
      pageSize,
    }: {
      page: number;
      pageSize: number;
    }) => ({
      items: PAGE_ITEMS.slice((page - 1) * pageSize, page * pageSize),
      total: PAGE_ITEMS.length,
    });
  },
});
