import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A19-F02',
  'Touch-friendly option target sizing',
  'min-touch-target 44 grows rows and buttons to a finger-sized target.',
  [
    ['min-touch-target', '44'],
    ['clearable', true],
    ['show-toggle', true],
  ],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
