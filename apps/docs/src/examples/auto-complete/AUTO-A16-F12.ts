import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A16-F12',
  'Dropdown Toggle Button',
  'show-toggle adds a chevron that opens or closes the list.',
  [['show-toggle', true]],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
