import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries, remoteCountries } from '../../lib/listbox-example.js';
export default warAutocompleteExample(
  'AUTO-A02-F12',
  'Async result caching',
  'cache keeps query results; repeat a query and the source is not called again.',
  [['debounce', '0']],
  {
    setup: (f) => {
      f.dataset.calls = '0';
      f.cache = true;
      f.dataSource = remoteCountries(150, () => {
        f.dataset.calls = String(Number(f.dataset.calls) + 1);
      });
    },
    actions: [
      ['Calls so far', (f) => ({ calls: Number(f.dataset.calls) })],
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
