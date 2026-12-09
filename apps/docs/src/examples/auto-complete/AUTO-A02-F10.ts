import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A02-F10',
  'Debounce and minimum query length',
  'debounce 400 ms and min-length 2 keep the source from being called on every keystroke.',
  [
    ['debounce', '400'],
    ['min-length', '2'],
  ],
  {
    setup: (f) => {
      f.dataset.calls = '0';
      f.dataSource = remoteCountries(100, () => {
        f.dataset.calls = String(Number(f.dataset.calls) + 1);
      });
    },
    actions: [['Calls so far', (f) => ({ calls: Number(f.dataset.calls) })]],
  },
);
