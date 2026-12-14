import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A11-F15',
  'Rich Option Content and Option Accessible Names',
  'Rich rows keep a concise accessible name through the option label.',
  [],
  {
    setup: (f) => {
      f.options = countries;
      f.optionTemplate = (c) => `${c.label} - rich row`;
    },
  },
);
