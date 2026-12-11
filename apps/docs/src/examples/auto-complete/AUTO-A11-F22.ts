import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A11-F22',
  'Accessible Multi-Select with Chips',
  'aria-multiselectable, named remove buttons and a status message with the count.',
  [['multiple', true]],
  {
    setup: (f) => {
      f.options = countries;
      f.selection = ['Germany', 'Japan'];
      f.removeLabel = 'Remove';
    },
  },
);
