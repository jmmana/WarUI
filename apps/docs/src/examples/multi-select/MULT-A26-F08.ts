import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A26-F08',
  'ARIA inspector and announcement preview',
  'ariaState reads the live ARIA attributes of the input, list and active option.',
  [['label', 'Fruit']],
  {
    setup: (f) => {
      f.options = [
        'Apple',
        'Banana',
        'Cherry',
        'Date',
        'Elderberry',
        'Fig',
        'Grape',
        'Honeydew',
      ];
    },
    actions: [
      [
        'Open',
        async (f) => {
          f.show();
          await f.updateComplete;
          return f.ariaState();
        },
      ],
    ],
  },
);
