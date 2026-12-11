import {
  warAutocompleteExample,
  pagedItems,
} from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A14-F14',
  'Stale response discarding and request cancellation',
  'Each page request gets an AbortSignal; a slower old response never replaces the new one.',
  [
    ['debounce', '0'],
    ['page-size', '5'],
  ],
  {
    setup: (f) => {
      f.cache = true;
      f.dataSource = pagedItems(200, 250);
    },
  },
);
