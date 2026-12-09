import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A15-F01',
  'Required value rule',
  'A required field blocks form submission while it is empty.',
  [
    ['required', true],
    ['name', 'country'],
  ],
  { form: true },
);
