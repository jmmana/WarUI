import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A01-F15',
  'Native Form Serialization',
  'Each selected value is submitted as its own entry under the field name.',
  [['name', 'countries']],
  {
    setup: (f) => {
      f.value = ['Germany', 'Japan'];
    },
    form: true,
  },
);
