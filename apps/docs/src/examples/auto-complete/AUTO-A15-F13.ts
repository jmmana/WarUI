import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A15-F13',
  'Validity inspection API and events',
  'The form reports validity through the standard API: the button calls checkValidity() on the form.',
  [
    ['required', true],
    ['name', 'country'],
  ],
  {
    form: true,
    actions: [['checkValidity()', (f) => ({ valid: f.form?.checkValidity() })]],
  },
);
