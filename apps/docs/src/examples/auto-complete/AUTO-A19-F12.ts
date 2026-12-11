import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A19-F12',
  'Tap vs scroll discrimination on option rows',
  'tap-move-tolerance 10: scrolling the list with a finger does not select a row.',
  [['tap-move-tolerance', '10']],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
