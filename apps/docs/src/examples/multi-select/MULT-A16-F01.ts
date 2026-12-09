import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A16-F01',
  'Disabled State',
  'A disabled field cannot be focused or changed.',
  [['disabled', true]],
  {
    setup: (f) => {
      f.value = ['Germany', 'Japan'];
    },
  },
);
