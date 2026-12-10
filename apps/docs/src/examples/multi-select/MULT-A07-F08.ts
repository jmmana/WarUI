import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A07-F08',
  'Disabled and locked options in bulk operations',
  'Select all adds everything and Clear all leaves the locked value.',
  [['select-all', true]],
  {
    setup: (f) => {
      f.value = ['Brazil'];
      f.lockedValues = ['Brazil'];
    },
  },
);
