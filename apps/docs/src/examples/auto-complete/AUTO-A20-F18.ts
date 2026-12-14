import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A20-F18',
  'Per-context recent history',
  'recentSearches.context keeps a separate history per place in the app.',
  [],
  {
    setup: (f) => {
      f.options = ['Alpha', 'Beta', 'Gamma'];
      f.recentSearches = {
        maxItems: 5,
        context: 'checkout',
        namespace: 'demo-a20-ctx',
      };
    },
  },
);
