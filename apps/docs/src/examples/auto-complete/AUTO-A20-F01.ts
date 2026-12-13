import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A20-F01',
  'Session recent searches shown on empty focus',
  'Pick a country, reopen the list: it appears under Recent.',
  [['open-on-focus', true]],
  {
    setup: (f) => {
      f.options = countries;
      f.recentSearches = { maxItems: 5 };
    },
  },
);
