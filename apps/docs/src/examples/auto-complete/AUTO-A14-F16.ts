import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { pagedItems } from '../../lib/auto-complete-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A14-F16',
  'Page load error with inline retry',
  'Page 2 fails once; an inline Retry row loads it again.',
  [
    ['debounce', 0],
    ['page-size', 5],
    ['load-mode', 'button'],
  ],
  {
    setup: (f) => {
      f.dataSource = pagedItems(20, 300, { failSecondOnce: true });
    },
  },
);
