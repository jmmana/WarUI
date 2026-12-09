import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A03-F22',
  'Server-Side Filtering Mode',
  'The data source receives the typed text and does the filtering; the list shows what it returns.',
  [],
  {
    setup: (f) => {
      f.dataSource = remoteCountries(300);
    },
  },
);
