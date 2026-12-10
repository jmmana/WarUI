import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { pagedItems } from '../../lib/auto-complete-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A14-F03',
  'Cursor-based paging',
  'The nextCursor of each page is passed back as cursor on the next request.',
  [
    ['debounce', 0],
    ['page-size', 5],
    ['load-mode', 'button'],
  ],
  {
    setup: (f) => {
      f.dataSource = pagedItems(20, 200);
    },
  },
);
