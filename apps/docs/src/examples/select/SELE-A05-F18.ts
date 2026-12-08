import { selectDemo, cities } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A05-F18',
  'Query lifecycle',
  'With keep-query the search text survives closing.',
  {
    attributes: [['searchable', true]],
    options: cities,
    actions: {
      'Toggle keep-query': (e) => {
        e.keepQuery = !e.keepQuery;
      },
    },
    state: (e) => `keepQuery: ${String(e.keepQuery)}`,
  },
);
