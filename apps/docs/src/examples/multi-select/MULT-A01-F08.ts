import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A01-F08',
  'Maximum Selection Limit',
  'max-selected limits the number of chips; the extra choice is refused and war-limit is logged.',
  [['max-selected', '3']],
  {
    setup: (f) => {
      f.value = ['Germany', 'Japan', 'Brazil'];
    },
  },
);
