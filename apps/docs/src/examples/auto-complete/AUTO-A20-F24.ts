import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A20-F24',
  'Local event hooks for app-owned analytics',
  'recent-add, recent-remove and history-clear fire locally; nothing is sent anywhere.',
  [],
  {
    setup: (f) => {
      f.options = ['Alpha', 'Beta', 'Gamma'];
      f.recentSearches = { maxItems: 5 };
    },
  },
);
