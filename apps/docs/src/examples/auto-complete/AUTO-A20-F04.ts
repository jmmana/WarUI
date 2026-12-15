import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A20-F04',
  'History size limit, dedupe and move-to-top',
  'maxItems 3, and a repeated value moves to the top.',
  [['open-on-focus', true]],
  {
    actions: [
      [
        'Record Brazil',
        async (f) => {
          f.recordRecent('Brazil');
          return await f.getRecent();
        },
      ],
      [
        'Record Japan',
        async (f) => {
          f.recordRecent('Japan');
          return await f.getRecent();
        },
      ],
    ],
    setup: (f) => {
      f.options = countries;
      f.recentSearches = { maxItems: 3 };
    },
  },
);
