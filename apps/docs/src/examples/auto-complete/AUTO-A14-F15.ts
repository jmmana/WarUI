import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { pagedItems } from '../../lib/auto-complete-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A14-F15',
  'Single in-flight page guard',
  'Repeated loadMore calls while a page loads are ignored.',
  [
    ['debounce', 0],
    ['page-size', 5],
    ['load-mode', 'button'],
  ],
  {
    setup: (f) => {
      f.dataSource = pagedItems(20, 1500);
    },
  },
);
