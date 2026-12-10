import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { pagedItems } from '../../lib/auto-complete-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A04-F09',
  'Automatic retry with exponential backoff',
  'Failed requests are retried 2 times (200 ms, then 400 ms) before the error shows.',
  [
    ['debounce', 0],
    ['retry-attempts', 2],
    ['retry-base-ms', 200],
  ],
  {
    setup: (f) => {
      f.dataSource = () => Promise.reject(new Error('offline'));
    },
  },
);
