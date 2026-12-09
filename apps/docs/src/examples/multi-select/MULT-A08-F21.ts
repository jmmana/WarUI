import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A08-F21',
  'Programmatic and controlled open state',
  'show() and hide() open and close the list from code.',
  [],
  {
    actions: [
      [
        'show()',
        (f) => {
          f.show();
        },
      ],
      [
        'hide()',
        (f) => {
          f.hide();
        },
      ],
    ],
  },
);
