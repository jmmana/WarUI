import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A04-F06',
  'Request cancellation via AbortSignal',
  'A newer query aborts the previous request through its AbortSignal; the button shows how many were aborted.',
  [['debounce', '0']],
  {
    setup: (f) => {
      f.dataset.aborted = '0';
      f.dataSource = remoteCountries(800, (_, signal) => {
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
