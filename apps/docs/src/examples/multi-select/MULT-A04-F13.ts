import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { people } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A04-F13',
  'Relevance ranking of results',
  'filterSort puts exact and prefix matches first.',
  [],
  {
    options: people,
    setup: (f) => {
      f.filterSort = true;
      f.setFilter('a');
    },
    actions: [['Read filter', (f) => f.getFilterState()]],
  },
);
