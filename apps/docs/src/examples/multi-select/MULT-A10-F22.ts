import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A10-F22',
  'Server total count and select all matching',
  'The server total drives Showing N of M and a query-based select all.',
  [],
  {
    setup: (f) => {
      f.options = [];
      f.debounce = 0;
      f.dataSource = () =>
        Promise.resolve({ rows: ['Austria', 'Belgium'] } as never);
      f.transformResponse = (r) => ({
        items: (r as { rows: string[] }).rows,
        total: 1240,
      });
    },
    actions: [
      [
        'Type a',
        (f) => {
          f.setFilter('a');
          return { typed: true };
        },
      ],
      [
        'Read total',
        (f) => ({ text: f.totalText, all: f.selectAllMatching() }),
      ],
    ],
  },
);
