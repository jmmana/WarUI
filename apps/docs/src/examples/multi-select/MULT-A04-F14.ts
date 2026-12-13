import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A04-F14',
  'Preserving the query after selection',
  'Without select in filterResetOn the query stays after picking.',
  [],
  {
    setup: (f) => {
      f.filterResetOn = ['close'];
      f.setFilter('b');
    },
    actions: [['Read filter', (f) => f.getFilterState()]],
  },
);
