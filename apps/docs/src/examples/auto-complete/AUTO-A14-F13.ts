import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { pagedItems } from '../../lib/auto-complete-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A14-F13',
  'Paging reset on query change',
  'Typing again starts over at the first page.',
  [
    ['debounce', 0],
    ['page-size', 4],
    ['load-mode', 'button'],
  ],
  {
    setup: (f) => {
      f.dataSource = pagedItems(16, 200);
    },
  },
);
