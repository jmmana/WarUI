import {
  warAutocompleteExample,
  pagedItems,
} from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A02-F15',
  'Server-side paging and load-more',
  'page-size 5 with load-more on scroll; the total is shown.',
  [
    ['debounce', '0'],
    ['page-size', '5'],
    ['show-total', true],
  ],
  {
    setup: (f) => {
      f.dataSource = pagedItems(23, 250);
    },
  },
);
