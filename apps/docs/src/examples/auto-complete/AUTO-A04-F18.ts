import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { pagedItems } from '../../lib/auto-complete-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A04-F18',
  'Paged loading with load-more on scroll',
  'With page-size set the source is called page by page; scrolling to the end loads the next page.',
  [
    ['debounce', 0],
    ['page-size', 10],
    ['list-height', 160],
  ],
  {
    setup: (f) => {
      f.dataSource = pagedItems(60);
    },
  },
);
