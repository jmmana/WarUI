import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A10-F24',
  'Offline detection and recovery',
  'Going offline pauses requests and shows a message; coming back retries.',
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
    actions: [['Read state', (f) => ({ offline: f.offline })]],
  },
);
