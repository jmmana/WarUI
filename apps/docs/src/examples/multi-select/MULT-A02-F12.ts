import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A02-F12',
  'Resolving selected values missing from options',
  'Selected values missing from the options are kept as chips and submitted.',
  [['name', 'countries']],
  {
    setup: (f) => {
      f.value = ['Atlantis'];
    },
    form: true,
  },
);
