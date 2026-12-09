import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A15-F15',
  'Constraint Validation API integration',
  'A required, empty field makes the surrounding form invalid in the Constraint Validation API; pick a value and check again.',
  [
    ['required', true],
    ['name', 'country'],
  ],
  {
    form: true,
    actions: [
      ['form.checkValidity()', (f) => ({ valid: f.form?.checkValidity() })],
      ['form.reportValidity()', (f) => ({ valid: f.form?.reportValidity() })],
    ],
  },
);
