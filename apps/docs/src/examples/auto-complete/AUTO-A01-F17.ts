import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A01-F17',
  'Form value serialization',
  'The committed value is submitted under the field name; Submit shows the form data.',
  [
    ['name', 'country'],
    ['value', 'Germany'],
  ],
  { form: true },
);
