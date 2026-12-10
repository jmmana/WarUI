import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { pagedItems } from '../../lib/auto-complete-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A04-F21',
  'Lifecycle cancellation on close',
  'With cancel-on-close the pending request is aborted when the list closes.',
  [
    ['debounce', 0],
    ['cancel-on-close', true],
  ],
  {
    setup: (f) => {
      f.dataSource = remoteCountries(3000);
    },
  },
);
