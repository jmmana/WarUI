import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A20-F21',
  'Cross-tab history sync',
  'syncTabs reloads the history when another tab changes it and fires recent-sync.',
  [],
  {
    setup: (f) => {
      f.options = ['Alpha', 'Beta', 'Gamma'];
      f.recentSearches = {
        maxItems: 5,
        namespace: 'demo-a20-sync',
        syncTabs: true,
      };
    },
  },
);
