import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A10-F26',
  'RTL and bidirectional key mapping',
  'With dir rtl the chip-navigation arrows mirror visually.',
  [
    ['multiple', true],
    ['dir', 'rtl'],
  ],
  {
    setup: (f) => {
      f.options = countries;
      f.selection = ['Germany', 'Japan'];
    },
  },
);
