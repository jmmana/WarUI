import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A04-F08',
  'Filter-in-input vs filter-in-panel mode',
  'filterPlacement panel adds a search box at the top of the panel.',
  [],
  {
    setup: (f) => {
      f.filterPlacement = 'panel';
      f.show();
    },
    actions: [['Read filter', (f) => f.getFilterState()]],
  },
);
