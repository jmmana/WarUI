import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A22-F09',
  'CSS containment for the tag area',
  'containment limits layout work to the field.',
  [['containment', 'layout']],
  {
    setup: (f) => {
      f.options = Array.from({ length: 10 }, (_, i) => `Option ${i + 1}`);
    },
    actions: [
      [
        'strict',
        (f) => {
          f.containment = 'strict';
        },
      ],
      [
        'layout',
        (f) => {
          f.containment = 'layout';
        },
      ],
      [
        'none',
        (f) => {
          f.containment = 'none';
        },
      ],
    ],
  },
);
