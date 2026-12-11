import {
  warMultiSelectExample,
  pressKey,
} from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A12-F15',
  'Type-ahead character search in non-filterable mode',
  'With filterable off, typing characters jumps to the next label that starts with them; repeating one letter cycles.',
  [['filterable', 'false']],
  {
    setup: (f) => {
      f.options = ['Apple', 'Avocado', 'Banana', 'Blueberry', 'Cherry'];
      f.typeAheadDelay = 500;
    },
    actions: [
      ['Type a', (f) => pressKey(f, 'a')],
      ['Type a again', (f) => pressKey(f, 'a')],
      ['Type b', (f) => pressKey(f, 'b')],
    ],
  },
);
