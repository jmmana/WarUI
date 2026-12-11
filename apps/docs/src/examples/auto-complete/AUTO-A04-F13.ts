import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A04-F13',
  'Cache key normalisation',
  "cacheKey trims and lowercases, so 'Ger' and ' ger ' share one entry.",
  [['debounce', '0']],
  {
    setup: (f) => {
      f.dataset.calls = '0';
      f.dataSource = remoteCountries(150, () => {
        f.dataset.calls = String(Number(f.dataset.calls) + 1);
      });
      f.cache = true;
      f.cacheKey = (q) => q.trim().toLowerCase();
    },
    actions: [['Calls so far', (f) => ({ calls: Number(f.dataset.calls) })]],
  },
);
