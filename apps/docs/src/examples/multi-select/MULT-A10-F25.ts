import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A10-F25',
  'Screen-reader announcements for async states',
  'One throttled live region announces loading, counts and errors.',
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
    ],
  },
);
