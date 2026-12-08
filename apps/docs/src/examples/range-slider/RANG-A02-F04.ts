import { warRangeSliderExample } from '../../lib/range-slider-example.js';

export default warRangeSliderExample(
  'RANG-A02-F04',
  'Keyboard control',
  'Arrows, Page keys, Home and End move the focused thumb; keymap remaps keys.',
  {
    attributes: [
      ['label', 'Keys'],
      ['value', '20,80'],
      ['show-keymap', true],
    ],
    setup: ({ s, button }) => {
      s.keymap = { j: 'decrement', k: 'increment' };
      button('Focus the first thumb (also try j and k)', () => s.focusThumb(0));
    },
    code: "s.keymap = { j: 'decrement', k: 'increment' };\nbutton('Focus the first thumb (also try j and k)', () => s.focusThumb(0));",
  },
);
