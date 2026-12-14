import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A16-F23',
  'RTL layout for labels and adornments',
  'dir rtl mirrors adornments and the label.',
  [
    ['dir', 'rtl'],
    ['prefix-text', '#'],
    ['label', 'Fruit'],
    ['label-placement', 'floating'],
  ],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date'];
      f.value = ['Apple'];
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
