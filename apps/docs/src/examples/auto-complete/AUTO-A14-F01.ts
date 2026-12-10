import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { pagedItems } from '../../lib/auto-complete-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A14-F01',
  'Infinite scroll from a paged data source',
  'Scrolling near the end of the list loads the next page.',
  [
    ['debounce', 0],
    ['page-size', 10],
    ['list-height', 160],
  ],
  {
    setup: (f) => {
      f.dataSource = pagedItems(80);
    },
  },
);
