import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A20-F02',
  'Opt-in persistent history in localStorage',
  'Passing storage persists the recents across reloads; without it they stay in memory.',
  [['open-on-focus', true]],
  {
    setup: (f) => {
      f.options = countries;
      f.recentSearches = { namespace: 'demo-recents', storage: localStorage };
    },
  },
);
