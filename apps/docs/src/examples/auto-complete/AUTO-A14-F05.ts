import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { pagedItems } from '../../lib/auto-complete-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A14-F05',
  'Loading-more indicator row',
  'While the next page loads a row says so, and the live region announces it.',
  [
    ['debounce', 0],
    ['page-size', 5],
    ['load-mode', 'button'],
    ['loading-more-text', 'Loading more results…'],
  ],
  {
    setup: (f) => {
      f.dataSource = pagedItems(20, 1200);
    },
  },
);
