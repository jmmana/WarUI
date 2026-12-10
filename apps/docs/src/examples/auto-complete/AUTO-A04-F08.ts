import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { pagedItems } from '../../lib/auto-complete-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A04-F08',
  'Error state with manual retry',
  'A failed request shows the error text and a Retry button.',
  [
    ['debounce', 0],
    ['retry-text', 'Try again'],
  ],
  {
    setup: (f) => {
      f.dataSource = () => Promise.reject(new Error('offline'));
    },
  },
);
