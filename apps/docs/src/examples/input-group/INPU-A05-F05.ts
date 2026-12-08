import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A05-F05',
  'Search with filters',
  'Filter chips narrow the query.',
  {
    attributes: [
      ['label', 'Search'],
      ['pattern', 'search'],
      ['clearable', true],
    ],
    setup: ({ g, log }) => {
      g.filters = ['Docs', 'Issues', 'People'];
      g.addEventListener('war-change', () =>
        log({ query: g.value, filters: g.activeFilters }),
      );
    },
    code: "g.filters = ['Docs', 'Issues', 'People'];\ng.addEventListener('war-change', () => log({ query: g.value, filters: g.activeFilters }));",
  },
);
