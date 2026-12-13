import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A24-F14',
  'History retention: TTL, scoping and encryption hook',
  'ttlMs expires entries and the context key scopes them per user.',
  [
    ['open-on-focus', true],
    ['suggestion-context', 'user-1'],
  ],
  {
    setup: (f) => {
      f.options = countries;
      f.recentSearches = { ttlMs: 3600000 };
    },
  },
);
