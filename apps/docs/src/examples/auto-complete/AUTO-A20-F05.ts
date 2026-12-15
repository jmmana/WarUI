import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A20-F05',
  'Remove a single recent item',
  'Each recent row has a remove button; removeRecent does it from code.',
  [['open-on-focus', true]],
  {
    actions: [['removeRecent Japan', async (f) => await f.removeRecent('Japan')]],
    setup: (f) => {
      f.options = countries;
      f.recentSearches = { maxItems: 5 };
      f.recordRecent('Germany');
      f.recordRecent('Japan');
    },
  },
);
