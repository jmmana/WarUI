import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { bigList } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A13-F14',
  'Time-Sliced Main-Thread Filtering',
  'autoCompleteFilterChunked scans 100 000 items in slices that yield to the browser.',
  [['virtual-scroll', true]],
  {
    setup: (f) => {
      f.options = bigList;
      f.itemHeight = 32;
      f.listHeight = 240;
    },
  },
);
