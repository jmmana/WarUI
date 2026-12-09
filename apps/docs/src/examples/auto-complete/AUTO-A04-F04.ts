import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A04-F04',
  'Minimum query length gate',
  'The source is not called until three characters are typed.',
  [['min-length', '3']],
  {
    setup: (f) => {
      f.dataSource = remoteCountries(200);
    },
  },
);
