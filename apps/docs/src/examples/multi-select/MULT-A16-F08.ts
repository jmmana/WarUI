import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A16-F08',
  'Floating label',
  'The label sits above the field instead of inside it.',
  [
    ['label', 'Fruit'],
    ['label-placement', 'floating'],
  ],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date'];
    },
    actions: [
      [
        'Top',
        (f) => {
          f.labelPlacement = 'top';
        },
      ],
      [
        'Floating',
        (f) => {
          f.labelPlacement = 'floating';
        },
      ],
      [
        'Inline',
        (f) => {
          f.labelPlacement = 'inline';
        },
      ],
    ],
  },
);
