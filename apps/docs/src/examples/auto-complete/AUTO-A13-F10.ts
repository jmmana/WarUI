import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { bigList } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A13-F10',
  'Debounced and Throttled Query Processing',
  'filter-delay-ms 200 defers local filtering of 100 000 items while typing.',
  [
    ['filter-delay-ms', '200'],
    ['virtual-scroll', true],
  ],
  {
    setup: (f) => {
      f.options = bigList;
      f.itemHeight = 32;
      f.listHeight = 240;
    },
  },
);
