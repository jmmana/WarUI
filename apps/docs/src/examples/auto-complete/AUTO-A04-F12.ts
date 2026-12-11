import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A04-F12',
  'Result caching with TTL',
  'cache with ttlMs 30000 and maxEntries 20: repeating a query makes no call; war-cache-hit is logged.',
  [['debounce', '0']],
  {
    setup: (f) => {
      f.dataset.calls = '0';
      f.dataSource = remoteCountries(150, () => {
        f.dataset.calls = String(Number(f.dataset.calls) + 1);
      });
      f.cache = { ttlMs: 30000, maxEntries: 20 };
    },
    actions: [['Calls so far', (f) => ({ calls: Number(f.dataset.calls) })]],
  },
);
