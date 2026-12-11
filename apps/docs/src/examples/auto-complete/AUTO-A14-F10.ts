import {
  warAutocompleteExample,
  pagedItems,
} from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A14-F10',
  'Scroll-position preservation during appends',
  'preserve-scroll-on-load keeps the visible rows still when a page is appended.',
  [
    ['debounce', '0'],
    ['page-size', '5'],
    ['preserve-scroll-on-load', true],
  ],
  {
    setup: (f) => {
      f.cache = true;
      f.dataSource = pagedItems(200, 250);
    },
  },
);
