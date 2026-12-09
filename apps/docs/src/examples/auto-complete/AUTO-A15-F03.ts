import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A15-F03',
  'Disabled state',
  'A disabled field cannot be focused or changed and is not submitted.',
  [
    ['disabled', true],
    ['value', 'Germany'],
    ['name', 'country'],
  ],
  { form: true },
);
