import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A20-F14',
  'Pluggable storage adapter',
  'storage accepts any getItem/setItem/removeItem object, here an in-memory map.',
  [],
  {
    setup: (f) => {
      f.options = ['Alpha', 'Beta', 'Gamma'];
      const memory = new Map<string, string>();
      f.recentSearches = {
        maxItems: 5,
        storage: {
          getItem: (k) => memory.get(k) ?? null,
          setItem: (k, v) => void memory.set(k, v),
          removeItem: (k) => void memory.delete(k),
        },
      };
    },
  },
);
