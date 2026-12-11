import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A04-F16',
  'Prefetch on focus and hover intent',
  "prefetch-on-focus loads the query 'a' into the cache before the user types.",
  [
    ['debounce', '0'],
    ['prefetch-on-focus', true],
    ['prefetch-on-hover', true],
    ['prefetch-query', 'a'],
  ],
  {
    setup: (f) => {
      f.dataset.calls = '0';
      f.dataSource = remoteCountries(150, () => {
        f.dataset.calls = String(Number(f.dataset.calls) + 1);
      });
      f.cache = true;
    },
    actions: [['Calls so far', (f) => ({ calls: Number(f.dataset.calls) })]],
  },
);
