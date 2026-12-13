import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A24-F12',
  'Opt-in query history (off by default)',
  'Nothing is remembered until recentSearches is set; here it stays in memory.',
  [['open-on-focus', true]],
  {
    setup: (f) => {
      f.options = countries;
      f.recentSearches = {};
    },
  },
);
