import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A21-F13',
  'Blazor EditForm and validation integration',
  'required and minSelected feed the validation state a form reads.',
  [
    ['required', true],
    ['min-selected', '2'],
  ],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Kiwi', 'Mango'];
    },
    actions: [['Validate', (f) => ({ valid: f.reportValidity() })]],
  },
);
