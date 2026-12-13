import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { people } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A04-F20',
  'Locale-aware normalization',
  'filterLocale folds case with the given language rules.',
  [],
  {
    options: people,
    setup: (f) => {
      f.filterLocale = 'tr';
      f.setFilter('a');
    },
    actions: [['Read filter', (f) => f.getFilterState()]],
  },
);
