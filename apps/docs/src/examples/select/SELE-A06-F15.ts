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
  'SELE-A06-F15',
  'End-of-list and total count display',
  'Shows how much is loaded and marks the end of the list.',
  {
    attributes: [
      ['label', 'Order'],
      ['searchable', true],
    ],
    props: { pageLoader, showTotal: true, showEndOfList: true },
    actions: {
      'hide totals': (el) => (el.showTotal = false),
      'custom end text': (el) => (el.messages = { endOfList: 'That is all' }),
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
