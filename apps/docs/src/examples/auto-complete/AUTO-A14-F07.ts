import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { pagedItems } from '../../lib/auto-complete-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A14-F07',
  'Total-count display',
  'With show-total the list ends with "Showing N of T".',
  [
    ['debounce', 0],
    ['page-size', 5],
    ['load-mode', 'button'],
    ['show-total', true],
  ],
  {
    setup: (f) => {
      f.dataSource = pagedItems(23, 200);
    },
  },
);
