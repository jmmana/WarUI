import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A22-F21',
  'Form-associated Web Component',
  'ElementInternals gives submission, reset, disabled fieldset and constraint validation.',
  [
    ['name', 'country'],
    ['required', true],
  ],
  {
    form: true,
    setup: (f) => {
      f.options = countries;
    },
  },
);
