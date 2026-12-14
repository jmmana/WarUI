import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { pagedItems } from '../../lib/auto-complete-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A14-F21',
  'Screen-reader announcements for page loads',
  'The live region announces "Loading more\u2026" and the new result count.',
  [
    ['debounce', 0],
    ['page-size', 5],
    ['load-mode', 'button'],
  ],
  {
    setup: (f) => {
      f.dataSource = pagedItems(20, 600);
    },
  },
);
