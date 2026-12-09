import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A08-F17',
  'Loading state',
  'The list shows its loading text while the source answers (1.5 s).',
  [
    ['loading-text', 'Fetching countries…'],
    ['debounce', '0'],
  ],
  {
    setup: (f) => {
      f.dataSource = remoteCountries(1500);
    },
  },
);
