import {
  warMultiSelectExample,
  pressKey,
} from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A14-F22',
  'Typeahead navigation for non-filterable mode',
  'With filterable off, typing characters jumps to the next label that starts with them.',
  [['filterable', 'false']],
  {
    setup: (f) => {
      f.options = ['Apple', 'Avocado', 'Banana', 'Cherry'];
    },
    actions: [
      ['Type a', (f) => pressKey(f, 'a')],
      ['Type a again', (f) => pressKey(f, 'a')],
    ],
  },
);
