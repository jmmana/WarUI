import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A07-F06',
  'Mark selected items in the list and toggle to deselect',
  'Selected rows get a checkmark and picking them again deselects.',
  [
    ['multiple', true],
    ['selected-indicator', true],
    ['toggle-on-reselect', true],
  ],
  {
    setup: (f) => {
      f.options = countries;
      f.selection = ['Germany'];
    },
  },
);
