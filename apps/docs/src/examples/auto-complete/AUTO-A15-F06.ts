import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A15-F06',
  'Validation timing and interaction state',
  'error-timing input shows errors as soon as the user types.',
  [
    ['required', true],
    ['error-timing', 'input'],
  ],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
