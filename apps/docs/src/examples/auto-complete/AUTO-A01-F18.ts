import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A01-F18',
  'Form reset restores defaults',
  'Reset on the form returns the field to its initial value, Germany.',
  [
    ['name', 'country'],
    ['value', 'Germany'],
  ],
  { form: true },
);
