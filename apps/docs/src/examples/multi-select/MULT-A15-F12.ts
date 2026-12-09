import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A15-F12',
  'Constraint Validation API Compliance',
  'The form reports validity through the standard API: the button calls checkValidity().',
  [
    ['required', true],
    ['name', 'countries'],
  ],
  {
    form: true,
    actions: [['checkValidity()', (f) => ({ valid: f.form?.checkValidity() })]],
  },
);
