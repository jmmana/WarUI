import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A07-F12',
  'Clear-all button',
  'clearable shows a button that empties the whole selection.',
  [
    ['multiple', true],
    ['clearable', true],
  ],
  {
    setup: (f) => {
      f.options = countries;
      f.selection = ['Germany', 'Japan'];
    },
  },
);
