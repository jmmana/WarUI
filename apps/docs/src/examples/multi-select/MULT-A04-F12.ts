import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { people } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A04-F12',
  'Custom matcher function',
  'filterMatcher decides which options match.',
  [],
  {
    options: people,
    setup: (f) => {
      f.filterMatcher = (q, o) =>
        String((o as { id: string }).id).startsWith(q);
      f.setFilter('gr');
    },
    actions: [['Read filter', (f) => f.getFilterState()]],
  },
);
