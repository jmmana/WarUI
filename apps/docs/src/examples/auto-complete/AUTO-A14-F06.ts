import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { pagedItems } from '../../lib/auto-complete-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A14-F06',
  'End-of-results indicator',
  'After the last page the end text replaces the load-more button.',
  [
    ['debounce', 0],
    ['page-size', 5],
    ['load-mode', 'button'],
    ['end-text', 'No more results'],
  ],
  {
    setup: (f) => {
      f.dataSource = pagedItems(8, 200);
    },
  },
);
