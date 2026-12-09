import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A12-F09',
  'Backspace removes the last tag when the input is empty',
  'Backspace in the empty input removes the last chip.',
  [],
  {
    setup: (f) => {
      f.value = ['Germany', 'Japan'];
    },
  },
);
