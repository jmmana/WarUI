import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A16-F02',
  'Read-only State',
  'A read-only field shows its chips and ignores changes.',
  [['readonly', true]],
  {
    setup: (f) => {
      f.value = ['Germany', 'Japan'];
    },
  },
);
