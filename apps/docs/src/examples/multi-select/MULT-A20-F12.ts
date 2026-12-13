import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A20-F12',
  'Refresh remote data',
  'refresh reloads the source and applies the stale selection policy.',
  [['stale-selection', 'remove']],
  {
    setup: (f) => {
      f.options = Array.from({ length: 20 }, (_, i) => `Fruit ${i + 1}`);
      f.value = ['Fruit 1', 'Gone'];
    },
    actions: [
      [
        'Refresh',
        async (f) => ({
          stale: await f.refresh({ keepScroll: true }),
          value: f.value,
        }),
      ],
    ],
  },
);
