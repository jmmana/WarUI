import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A10-F06',
  'Empty, prompt and no-results states',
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
