import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A04-F15',
  'Stale-while-revalidate optimistic display',
  'stale-while-revalidate shows the cached list while a fresh request runs.',
  [
    ['debounce', '0'],
    ['stale-while-revalidate', true],
  ],
  {
    setup: (f) => {
      f.dataset.calls = '0';
      f.dataSource = remoteCountries(150, () => {
        f.dataset.calls = String(Number(f.dataset.calls) + 1);
      });
      f.cache = { ttlMs: 1 };
    },
    actions: [
      ['Calls so far', (f) => ({ calls: Number(f.dataset.calls) })],
      ['Revalidating?', (f) => ({ revalidating: f.revalidating })],
    ],
  },
);
