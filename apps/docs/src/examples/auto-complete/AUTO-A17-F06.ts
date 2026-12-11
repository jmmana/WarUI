import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A17-F06',
  'Windows Forced Colors Support',
  'Under forced-colors the field, list and active option use system colours.',
  [
    ['selected-indicator', true],
    ['value', 'Japan'],
  ],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
