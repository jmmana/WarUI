import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warMultiSelectExample(
  'MULT-A16-F13',
  'Loading state',
  'While the data source is pending the list shows the loading text.',
  [
    ['loading-text', 'Loading countries…'],
    ['debounce', '0'],
  ],
  {
    setup: (f) => {
      f.dataSource = remoteCountries(800);
    },
  },
);
