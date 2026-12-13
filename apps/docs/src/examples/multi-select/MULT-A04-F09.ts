import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { people } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A04-F09',
  'Multi-field search',
  'filterFields adds more option properties to the search.',
  [],
  {
    options: people,
    setup: (f) => {
      f.filterFields = ['id'];
      f.setFilter('ada');
    },
    actions: [['Read filter', (f) => f.getFilterState()]],
  },
);
