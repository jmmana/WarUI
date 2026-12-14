import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { pagedItems } from '../../lib/auto-complete-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A14-F02',
  'Offset-based paging',
  'The source receives offset and pageSize in its context.',
  [
    ['debounce', 0],
    ['page-size', 5],
    ['list-height', 160],
  ],
  {
    setup: (f) => {
      f.dataSource = pagedItems(40, 200);
    },
  },
);
