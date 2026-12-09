import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A03-F24',
  'Debounce and Result Caching',
  'debounce waits 600 ms after the last keystroke before the source is called; the button shows how many calls were made.',
  [['debounce', '600']],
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
