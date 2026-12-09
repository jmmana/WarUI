import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A20-F02',
  'Programmatic Focus and Blur',
  'focus() puts the caret in the search input.',
  [],
  {
    actions: [
      [
        'focus()',
        (f) => {
          f.focus();
        },
      ],
    ],
  },
);
