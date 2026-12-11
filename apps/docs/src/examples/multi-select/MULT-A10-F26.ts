import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A10-F26',
  'Request lifecycle events and debug log',
  'war-request events and an opt-in requestLog trace each call.',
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
      f.debugLog = true;
    },
    actions: [
      [
        'Type a',
        (f) => {
          f.setFilter('a');
          return { typed: true };
        },
      ],
      ['Read log', (f) => ({ log: f.requestLog.entries })],
    ],
  },
);
