import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A22-F06',
  'Angular adapter with forms integration',
  "The element is form-associated, so the Angular wrapper's ControlValueAccessor reads and writes its value; here a plain form shows the same contract.",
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
