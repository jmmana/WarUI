import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A20-F03',
  'Open, Close and Toggle the Dropdown',
  'show() and hide() open and close the list.',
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
