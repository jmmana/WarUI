import {
  warAutocompleteExample,
  pagedItems,
} from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A14-F17',
  'Virtualized rendering with infinite loading',
  'virtual-scroll with paging renders only the visible rows.',
  [
    ['debounce', '0'],
    ['page-size', '50'],
    ['virtual-scroll', true],
    ['item-height', '32'],
    ['list-height', '240'],
  ],
  {
    setup: (f) => {
      f.cache = true;
      f.dataSource = pagedItems(200, 250);
    },
  },
);
