import { selectDemo, later } from '../../lib/select-demo-kit.js';

const sortedServer = (
  _query: string,
  context: { signal: AbortSignal; sort?: string },
) => {
  const rows = ['Ada', 'Grace', 'Linus'];
  return later(
    context.sort === 'za' ? rows.reverse() : rows,
    300,
    context.signal,
  );
};

export default selectDemo(
  'SELE-A20-F21',
  'Server-side sorting',
  'The loader receives the sort and its order is kept.',
  {
    options: [],
    props: {
      sortMode: 'server',
      activeSort: 'az',
      sortMenu: [
        { id: 'az', label: 'A–Z' },
        { id: 'za', label: 'Z–A' },
      ],
      loader: sortedServer,
    },
    events: ['war-sort-change', 'war-load'],
  },
);
