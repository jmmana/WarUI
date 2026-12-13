import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { pagedItems } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A14-F18',
  'Loaded-items cap with page eviction',
  'maxLoadedItems drops the oldest items as new pages load and fires page-evicted.',
  [
    ['debounce', 0],
    ['page-size', 10],
    ['list-height', 160],
    ['maxLoadedItems', 30],
  ],
  {
    setup: (f) => {
      f.dataSource = pagedItems(200, 100);
    },
  },
);
