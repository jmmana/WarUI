import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A01-F16',
  'Required value and validity',
  'A required field is invalid while empty; submitting an empty form is blocked by the browser.',
  [
    ['required', true],
    ['name', 'country'],
  ],
  { form: true },
);
