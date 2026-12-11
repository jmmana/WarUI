import {
  warAutocompleteExample,
  pagedItems,
} from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A14-F23',
  'Paging state and scroll restoration on reopen',
  'cache plus scroll-restoration bring back loaded pages and offset on reopen.',
  [
    ['debounce', '0'],
    ['page-size', '5'],
    ['scroll-restoration', true],
  ],
  {
    setup: (f) => {
      f.cache = true;
      f.dataSource = pagedItems(200, 250);
    },
  },
);
