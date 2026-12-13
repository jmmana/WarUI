import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A20-F12',
  'Storage namespacing and schema versioning',
  'namespace separates histories; version and migrate upgrade stored data.',
  [],
  {
    setup: (f) => {
      f.options = ['Alpha', 'Beta', 'Gamma'];
      f.recentSearches = {
        namespace: 'demo-a20',
        version: 2,
        migrate: (stored) => (Array.isArray(stored) ? stored : undefined),
        maxItems: 5,
      };
    },
  },
);
