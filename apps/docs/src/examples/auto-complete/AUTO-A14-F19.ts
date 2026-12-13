import {
  warAutocompleteExample,
  pagedItems,
} from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A14-F19',
  "Hybrid mode: auto-load then 'Load more'",
  'auto-load-page-limit 2 loads two pages by scrolling, then shows a Load more row.',
  [
    ['debounce', '0'],
    ['page-size', '5'],
    ['auto-load-page-limit', '2'],
  ],
  {
    setup: (f) => {
      f.cache = true;
      f.dataSource = pagedItems(200, 250);
    },
  },
);
