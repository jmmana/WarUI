import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A23-F08',
  'Fullscreen panel with header, search and Done action',
  'fullscreen-title and done-label label the fullscreen panel; the variant is panel-variant.',
  [
    ['panel-variant', 'fullscreen'],
    ['fullscreen-title', 'Pick options'],
    ['done-label', 'Done'],
  ],
  {
    setup: (f) => {
      f.options = Array.from({ length: 400 }, (_, i) => `Option ${i + 1}`);
    },
    actions: [
      [
        'Open',
        (f) => {
          f.show();
        },
      ],
    ],
  },
);
