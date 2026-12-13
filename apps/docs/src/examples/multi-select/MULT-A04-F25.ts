import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A04-F25',
  'Result limit with show more',
  'filterMaxResults caps matches and reports how many are hidden.',
  [],
  {
    setup: (f) => {
      f.filterMaxResults = 3;
      f.setFilter('');
    },
    actions: [['Read filter', (f) => f.getFilterState()]],
  },
);
