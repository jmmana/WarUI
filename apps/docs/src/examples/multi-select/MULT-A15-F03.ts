import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A15-F03',
  'Required Validation',
  'A required field is invalid while nothing is selected; submitting is blocked by the browser.',
  [
    ['required', true],
    ['name', 'countries'],
  ],
  { form: true },
);
