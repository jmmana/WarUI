import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A04-F15',
  'Filter reset rules',
  'filterResetOn lists when the query clears.',
  [],
  {
    setup: (f) => {
      f.filterResetOn = ['close', 'select'];
      f.setFilter('c');
    },
    actions: [['Read filter', (f) => f.getFilterState()]],
  },
);
