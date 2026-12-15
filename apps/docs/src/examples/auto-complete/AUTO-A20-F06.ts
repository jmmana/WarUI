import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A20-F06',
  'Clear-history action',
  'A Clear action in the Recent header and clearRecent() wipe the history.',
  [['open-on-focus', true]],
  {
    actions: [
      [
        'clearRecent',
        async (f) => {
          await f.clearRecent();
          return await f.getRecent();
        },
      ],
    ],
    setup: (f) => {
      f.options = countries;
      f.recentSearches = { maxItems: 5 };
      f.recordRecent('Germany');
      f.recordRecent('Japan');
    },
  },
);
