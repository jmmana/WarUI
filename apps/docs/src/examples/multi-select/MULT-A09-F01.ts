import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A09-F01',
  'Default option rendering',
  'Each option is its label; selected ones are marked in the list.',
  [],
  {
    setup: (f) => {
      f.value = ['Germany', 'Japan'];
    },
  },
);
