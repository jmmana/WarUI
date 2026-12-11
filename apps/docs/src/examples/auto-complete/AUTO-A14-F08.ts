import {
  warAutocompleteExample,
  pagedItems,
} from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A14-F08',
  'Estimated and unknown totals',
  "total-count-kind estimate words the footer as 'about N'.",
  [
    ['debounce', '0'],
    ['page-size', '5'],
    ['show-total', true],
    ['total-count-kind', 'estimate'],
  ],
  {
    setup: (f) => {
      f.cache = true;
      f.dataSource = pagedItems(200, 250);
    },
  },
);
