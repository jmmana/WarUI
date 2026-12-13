import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A04-F03',
  'startsWith matching mode',
  'Only options whose label begins with the query remain.',
  [],
  {
    setup: (f) => {
      f.filterMatchMode = 'startsWith';
      f.setFilter('b');
    },
    actions: [['Read filter', (f) => f.getFilterState()]],
  },
);
