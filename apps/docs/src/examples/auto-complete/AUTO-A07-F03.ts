import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A07-F03',
  'Backspace removes the last chip',
  'Backspace in the empty input removes the last chip; try backspace-mode two-step too.',
  [
    ['multiple', true],
    ['backspace-mode', 'two-step'],
  ],
  {
    setup: (f) => {
      f.options = countries;
      f.selection = ['Germany'];
    },
  },
);
