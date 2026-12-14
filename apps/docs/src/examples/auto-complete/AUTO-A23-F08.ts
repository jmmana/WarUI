import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries, remoteCountries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A23-F08',
  'Remote Lookup Inside a Cell Editor',
  'A debounced remote source with an in-field spinner; ending the edit cancels the request.',
  [['debounce', '250']],
  {
    setup: (f) => {
      f.dataSource = remoteCountries(600);
    },
  },
);
