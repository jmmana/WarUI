import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A16-F12',
  'Prefix and suffix adornments',
  'Text adornments sit before the chips and after the input.',
  [
    ['prefix-text', '#'],
    ['suffix-text', 'items'],
  ],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date'];
      f.value = ['Apple'];
    },
    actions: [
      [
        'Swap',
        (f) => {
          f.prefixText = '@';
          f.suffixText = '';
        },
      ],
    ],
  },
);
