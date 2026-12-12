import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A04-F19',
  'In-flight request deduplication',
  'dedupe-in-flight (default) shares one request between identical queries.',
  [
    ['debounce', '0'],
    ['dedupe-in-flight', true],
  ],
  {
    setup: (f) => {
      f.dataset.calls = '0';
      f.dataSource = remoteCountries(150, () => {
        f.dataset.calls = String(Number(f.dataset.calls) + 1);
      });
    },
    actions: [['Calls so far', (f) => ({ calls: Number(f.dataset.calls) })]],
  },
);
