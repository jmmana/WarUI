import { warAutocompleteExample } from '../../lib/auto-complete-example.js';
import { countries } from '../../lib/listbox-example.js';

export default warAutocompleteExample(
  'AUTO-A11-F03',
  'Descriptions, Hints and Error Messages',
  'hint, error-message and invalid wire aria-describedby, aria-errormessage and aria-invalid.',
  [
    ['hint', 'Pick a country'],
    ['error-message', 'A country is required'],
    ['invalid', true],
  ],
  {
    setup: (f) => {
      f.options = countries;
    },
  },
);
