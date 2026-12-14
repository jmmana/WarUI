import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { pagedItems } from '../../lib/auto-complete-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A14-F12',
  'Stable active option across loads',
  'The highlighted option stays highlighted when a page is appended.',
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
