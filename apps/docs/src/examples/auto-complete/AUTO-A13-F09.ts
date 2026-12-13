import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A13-F09',
  'Scrolling-state placeholders for heavy templates',
  'placeholderWhileScrolling swaps rows for light placeholders during a scroll and restores them after scrollIdleMs.',
  [
    ['virtualScroll', true],
    ['placeholderWhileScrolling', true],
    ['scrollIdleMs', 150],
  ],
  {
    setup: (f) => {
      f.options = Array.from(
        { length: 20000 },
        (_, i) => 'Item ' + String(i + 1),
      );
    },
  },
);
