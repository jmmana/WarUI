import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A10-F07',
  'Load triggers and prefetch',
  'fetchOn decides when the first request runs.',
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
      f.fetchOn = 'open';
    },
    actions: [
      [
        'Open',
        (f) => {
          f.show();
          return { open: true };
        },
      ],
    ],
  },
);
