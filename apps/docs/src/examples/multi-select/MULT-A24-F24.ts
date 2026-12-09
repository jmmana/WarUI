import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A24-F24',
  'Form Serialization Integrity',
  'The submitted entries always match the chips; Submit shows the form data.',
  [['name', 'countries']],
  {
    setup: (f) => {
      f.value = ['Germany', 'Japan'];
    },
    form: true,
  },
);
