import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { bigList } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A13-F08',
  'Scroll and Active Position Preservation',
  'scroll-restoration keeps the scroll offset across close and reopen; getScrollState/setScrollState expose it.',
  [
    ['scroll-restoration', true],
    ['virtual-scroll', true],
  ],
  {
    actions: [['getScrollState', (f) => f.getScrollState()]],
    setup: (f) => {
      f.options = bigList;
      f.itemHeight = 32;
      f.listHeight = 240;
    },
  },
);
