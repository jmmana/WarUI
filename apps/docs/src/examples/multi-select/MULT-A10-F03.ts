import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A10-F03',
  'Loading indicators',
  'The list shows the configured loading text while a request is pending.',
  [
    ['loading-text', 'Searching…'],
    ['debounce', '0'],
  ],
  {
    setup: (f) => {
      f.dataSource = remoteCountries(1200);
    },
  },
);
