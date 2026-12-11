import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A15-F18',
  'Localized and templated validation messages',
  'validationMessages with {min} placeholders in Spanish.',
  [
    ['multiple', true],
    ['min-items', '2'],
    ['error-timing', 'input'],
  ],
  {
    actions: [['Errors', (f) => f.errors]],
    setup: (f) => {
      f.options = countries;
      f.validationMessages = { minItems: 'Elige al menos {min}' };
    },
  },
);
