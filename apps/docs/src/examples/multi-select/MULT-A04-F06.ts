import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A04-F06',
  'Debounced filtering',
  'debounce waits 500 ms after typing before the source runs; the button shows how many calls were made.',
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
