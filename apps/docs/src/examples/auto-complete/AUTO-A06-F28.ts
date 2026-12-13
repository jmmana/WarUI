import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A06-F28',
  'Synthetic sections: recent and pinned',
  'emptyQuery.pinned and recentSearches add Pinned and Recent sections on an empty query.',
  [],
  {
    setup: (f) => {
      f.options = ['Alpha', 'Beta', 'Gamma'];
      f.emptyQuery = { pinned: ['Alpha'], pinnedLabel: 'Pinned' };
      f.recentSearches = { maxItems: 5 };
    },
  },
);
