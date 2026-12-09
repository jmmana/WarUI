import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A15-F08',
  'Reset to Initial Value',
  'Reset returns the selection to the one the field started with.',
  [['name', 'countries']],
  {
    setup: (f) => {
      f.value = ['Germany', 'Japan'];
    },
    form: true,
  },
);
