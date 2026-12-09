import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A02-F09',
  'Async function source with AbortSignal',
  'The data source receives an AbortSignal that is aborted when a newer query replaces its request.',
  [['debounce', '0']],
  {
    setup: (f) => {
      f.dataset.aborted = '0';
      f.dataSource = remoteCountries(600, (_, signal) => {
        signal?.addEventListener('abort', () => {
          f.dataset.aborted = String(Number(f.dataset.aborted) + 1);
        });
      });
    },
    actions: [
      ['Aborted so far', (f) => ({ aborted: Number(f.dataset.aborted) })],
    ],
  },
);
