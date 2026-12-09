import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A12-F21',
  'Max selection limit feedback from the keyboard',
  'At max-selected (2) the keyboard cannot add more; war-limit reports the refusal.',
  [['max-selected', '2']],
  {
    setup: (f) => {
      f.value = ['Germany', 'Japan'];
    },
  },
);
