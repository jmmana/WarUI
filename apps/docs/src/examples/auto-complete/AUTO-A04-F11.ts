import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A04-F11',
  'Empty, idle and no-results states',
  'The list distinguishes loading, results and no-results (type "zzz").',
  [
    ['no-results-text', 'The source returned nothing'],
    ['loading-text', 'Searching…'],
  ],
  {
    setup: (f) => {
      f.dataSource = remoteCountries(500);
    },
  },
);
