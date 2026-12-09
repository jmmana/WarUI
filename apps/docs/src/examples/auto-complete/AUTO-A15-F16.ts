import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A15-F16',
  'Form reset and default value',
  'Reset returns the field to the value it had when it was first rendered.',
  [
    ['name', 'country'],
    ['value', 'Japan'],
  ],
  { form: true },
);
