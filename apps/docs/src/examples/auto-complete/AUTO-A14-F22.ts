import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { pagedItems } from '../../lib/auto-complete-example.js';
import { remoteCountries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A14-F22',
  'Programmatic paging API',
  'loadMore(), retry(), hasMore, loading and total are available on the element.',
  [
    ['debounce', 0],
    ['page-size', 5],
    ['load-mode', 'button'],
    ['show-total', true],
  ],
  {
    setup: (f) => {
      f.dataSource = pagedItems(20, 300);
    },
  },
);
