import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A16-F15',
  'Adornment Ordering and Stacking',
  'adornmentOrder puts the toggle before the clear button.',
  [
    ['clearable', true],
    ['show-toggle', true],
    ['value', 'Japan'],
  ],
  {
    setup: (f) => {
      f.options = countries;
      f.adornmentOrder = ['toggle', 'clear', 'spinner', 'suffix'];
    },
  },
);
