import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A20-F13',
  'History expiry (TTL)',
  'ttlMs drops entries older than the time-to-live.',
  [['open-on-focus', true]],
  {
    setup: (f) => {
      f.options = countries;
      f.recentSearches = { ttlMs: 60000 };
      f.recordRecent('Germany');
    },
  },
);
