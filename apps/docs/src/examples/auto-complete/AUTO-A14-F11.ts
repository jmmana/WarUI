import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { pagedItems } from '../../lib/auto-complete-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A14-F11',
  'Keyboard-triggered loading',
  'ArrowDown on the last option loads the next page and keeps the active option.',
  [
    ['debounce', 0],
    ['page-size', 4],
  ],
  {
    setup: (f) => {
      f.dataSource = pagedItems(16, 200);
    },
  },
);
