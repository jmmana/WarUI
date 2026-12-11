import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A07-F18',
  'Keyboard tag reordering',
  'reorderable: with a chip focused, Alt+Arrow moves it.',
  [
    ['multiple', true],
    ['reorderable', true],
  ],
  {
    setup: (f) => {
      f.options = countries;
      f.selection = ['Germany', 'Japan', 'Canada'];
    },
  },
);
