import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A23-F19',
  'Sticky mobile action footer',
  'mobile-footer keeps Clear and Apply at the bottom of the panel.',
  [
    ['mobile-footer', true],
    ['apply-mode', 'deferred'],
  ],
  {
    setup: (f) => {
      f.options = Array.from({ length: 50 }, (_, i) => `Option ${i + 1}`);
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
