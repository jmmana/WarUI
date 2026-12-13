import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A07-F21',
  'Disabled and read-only multi-select',
  'readonly shows the chips without editing affordances.',
  [
    ['multiple', true],
    ['readonly', true],
  ],
  {
    setup: (f) => {
      f.options = countries;
      f.selection = ['Germany', 'Japan'];
    },
  },
);
