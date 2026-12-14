import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A23-F11',
  'Mobile search autofocus policy',
  'shouldAutofocusSearch applies the always, never or auto policy with a threshold.',
  [
    ['mobile-search-autofocus', 'auto'],
    ['search-autofocus-threshold', '20'],
  ],
  {
    setup: (f) => {
      f.options = Array.from({ length: 8 }, (_, i) => `Option ${i + 1}`);
    },
    actions: [
      [
        'Mobile, 8 options',
        (f) => {
          f.updateViewport(400);
          return { focus: f.shouldAutofocusSearch() };
        },
      ],
      [
        'Mobile, 50 options',
        (f) => {
          f.options = Array.from({ length: 50 }, (_, i) => `Option ${i}`);
          f.updateViewport(400);
          return { focus: f.shouldAutofocusSearch() };
        },
      ],
    ],
  },
);
