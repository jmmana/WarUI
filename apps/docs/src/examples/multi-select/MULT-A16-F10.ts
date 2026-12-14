import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A16-F10',
  'Invalid state with error message',
  'A required empty field shows its error after validation.',
  [
    ['required', true],
    ['validate-on', 'change'],
  ],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date'];
    },
    actions: [['reportValidity()', (f) => ({ valid: f.reportValidity() })]],
  },
);
