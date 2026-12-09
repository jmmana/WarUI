import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A24-F10',
  'Duplicate Value Handling',
  'Selecting the same value twice never duplicates it.',
  [],
  {
    setup: (f) => {
      f.value = ['Japan'];
    },
    actions: [
      [
        'select(Japan)',
        (f) => ({ changed: f.select('Japan'), value: f.value }),
      ],
    ],
  },
);
