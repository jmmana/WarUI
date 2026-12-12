import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A04-F14',
  'Cache invalidation API',
  'invalidateCache drops entries by predicate; clearCache drops all.',
  [['debounce', '0']],
  {
    setup: (f) => {
      f.dataset.calls = '0';
      f.dataSource = remoteCountries(150, () => {
        f.dataset.calls = String(Number(f.dataset.calls) + 1);
      });
      f.cache = true;
    },
    actions: [
      ['Calls so far', (f) => ({ calls: Number(f.dataset.calls) })],
      ['Invalidate all', (f) => ({ dropped: f.invalidateCache(() => true) })],
      [
        'Clear cache',
        (f) => {
          f.clearCache();
          return 'cleared';
        },
      ],
    ],
  },
);
