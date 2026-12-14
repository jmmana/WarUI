import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A18-F15',
  'RTL keyboard semantics',
  'In rtl the arrow keys between chips follow the visual direction.',
  [['dir', 'rtl']],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date', 'Elderberry'];
      f.value = ['Apple', 'Banana', 'Cherry'];
    },
    actions: [
      [
        'LTR',
        (f) => {
          f.dir = 'ltr';
        },
      ],
      [
        'RTL',
        (f) => {
          f.dir = 'rtl';
        },
      ],
    ],
  },
);
