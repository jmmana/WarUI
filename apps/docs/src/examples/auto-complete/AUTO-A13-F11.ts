import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { bigList } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A13-F11',
  'Memoized Filtering with Incremental Narrowing',
  'memoize-filter reuses results per query; the action shows cache hits.',
  [
    ['memoize-filter', true],
    ['virtual-scroll', true],
  ],
  {
    actions: [['Cache stats', async (f) => await f.getFilterCacheStats()]],
    setup: (f) => {
      f.options = bigList;
      f.itemHeight = 32;
      f.listHeight = 240;
    },
  },
);
