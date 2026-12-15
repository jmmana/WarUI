import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A24-F15',
  'User-controlled history deletion',
  'Remove one entry or clear all, from the popup or from code (for example at logout).',
  [['open-on-focus', true]],
  {
    actions: [
      [
        'Logout: clearRecent',
        async (f) => {
          await f.clearRecent();
          return await f.getRecent();
        },
      ],
    ],
    setup: (f) => {
      f.options = countries;
      f.recentSearches = {};
      f.recordRecent('Germany');
      f.recordRecent('Japan');
    },
  },
);
