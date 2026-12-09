import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A01-F03',
  'Primitive String Values',
  'Plain strings are both the label and the value of each chip.',
  [],
  {
    setup: (f) => {
      f.value = ['Germany', 'Japan'];
    },
    actions: [['Read value', (f) => ({ value: f.value })]],
  },
);
