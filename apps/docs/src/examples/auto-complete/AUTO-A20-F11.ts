import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A20-F11',
  'Matching recents while typing',
  'showWhileTyping keeps matching recents above the results.',
  [['open-on-focus', true]],
  {
    setup: (f) => {
      f.options = countries;
      f.recentSearches = { showWhileTyping: true };
      f.recordRecent('Germany');
    },
  },
);
