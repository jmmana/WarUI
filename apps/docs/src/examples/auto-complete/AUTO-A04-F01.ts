import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A04-F01',
  'Async data source returning a Promise',
  'The options come from a function that returns a promise (300 ms here).',
  [],
  {
    setup: (f) => {
      f.dataSource = remoteCountries(300);
    },
  },
);
