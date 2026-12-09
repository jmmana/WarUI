import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A03-F23',
  'Stale Request Cancellation',
  'Every keystroke after the first aborts the previous request; only the latest answer is shown.',
  [['debounce', '0']],
  {
    setup: (f) => {
      f.dataset.aborted = '0';
      f.dataSource = remoteCountries(700, (_, signal) => {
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
