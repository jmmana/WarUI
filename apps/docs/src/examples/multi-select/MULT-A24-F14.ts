import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A24-F14',
  'Invalid and Orphaned Initial Values',
  'Initial values that are not in the options stay as chips and are never silently dropped.',
  [],
  {
    setup: (f) => {
      f.value = ['Atlantis'];
    },
    actions: [['Read value', (f) => ({ value: f.value })]],
  },
);
