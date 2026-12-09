import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A15-F01',
  'Native Form Submission with Name',
  'The values are submitted under the field name, one entry each; Submit shows the form data.',
  [['name', 'countries']],
  {
    setup: (f) => {
      f.value = ['Germany', 'Japan'];
    },
    form: true,
  },
);
