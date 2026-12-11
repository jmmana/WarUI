import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries, remoteCountries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A16-F13',
  'Loading Spinner',
  'An inline spinner while the remote source loads.',
  [['debounce', '0']],
  {
    setup: (f) => {
      f.options = countries;
      f.dataSource = remoteCountries(1500);
    },
  },
);
