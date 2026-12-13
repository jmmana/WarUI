import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A02-F18',
  'Lazy evaluation on first open',
  'loadOn open delays the options factory until the panel opens.',
  [],
  {
    setup: (f) => {
      f.loadOn = 'open';
      f.options = () => ['Austria', 'Belgium'];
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
