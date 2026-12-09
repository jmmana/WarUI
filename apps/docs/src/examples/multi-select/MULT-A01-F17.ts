import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A01-F17',
  'Form Reset Restores defaultValue',
  'Reset on the form returns the selection to the one it started with.',
  [['name', 'countries']],
  {
    setup: (f) => {
      f.value = ['Germany', 'Japan'];
    },
    form: true,
  },
);
