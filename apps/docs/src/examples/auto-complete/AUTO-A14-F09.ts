import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { pagedItems } from '../../lib/auto-complete-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A14-F09',
  'Configurable load threshold',
  'load-threshold sets how many pixels from the end the next page is requested.',
  [
    ['debounce', 0],
    ['page-size', 10],
    ['list-height', 160],
    ['load-threshold', 120],
  ],
  {
    setup: (f) => {
      f.dataSource = pagedItems(80);
    },
  },
);
