import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A02-F11',
  'Selection persistence across data refresh',
  'orphans drop prunes selected values missing from a refreshed list.',
  [],
  {
    setup: (f) => {
      f.orphans = 'drop';
      f.options = ['Austria', 'Belgium'];
      f.value = ['Austria', 'Belgium'];
    },
    actions: [
      [
        'Refresh list',
        (f) => {
          f.options = ['Austria'];
          return { value: f.value };
        },
      ],
    ],
  },
);
