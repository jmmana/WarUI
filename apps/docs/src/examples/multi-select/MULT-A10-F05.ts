import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A10-F05',
  'Debounce and minimum query length',
  'debounce 500 ms keeps the source from running on every keystroke; the button shows the call count.',
  [['debounce', '500']],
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
