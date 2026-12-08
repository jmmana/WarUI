import { selectDemo, later } from '../../lib/select-demo-kit.js';

const all = Array.from({ length: 200 }, (_, i) => `Order ${i + 1}`);

const pageLoader = (query: string, { page }: { page: number }) => {
  const found = all.filter((name) =>
    name.toLowerCase().includes(query.toLowerCase()),
  );
  return later(
    {
      items: found.slice((page - 1) * 50, page * 50),
      hasMore: page * 50 < found.length,
      total: found.length,
    },
    500,
  );
};

export default selectDemo(
  'SELE-A06-F13',
  'Incremental paging on scroll',
  'Pages of 50 arrive as you scroll or press down past the last row.',
  {
    attributes: [
      ['label', 'Order'],
      ['searchable', true],
    ],
    props: { pageLoader, showTotal: true },
    actions: {
      'loadMore()': (el) => {
        el.show();
        void (el as unknown as { loadMore(): Promise<void> }).loadMore();
      },
    },
    events: ['war-load-more'],
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
