import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A10-F11',
  'Cancellation with AbortSignal',
  'A newer query aborts the previous request through its AbortSignal; the button shows how many were aborted.',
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
