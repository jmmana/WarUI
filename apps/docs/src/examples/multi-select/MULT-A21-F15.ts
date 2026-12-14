import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A21-F15',
  'Form-associated custom element',
  'The field takes part in forms: it submits one entry per value and resets with the form.',
  [['name', 'countries']],
  {
    form: true,
    setup: (f) => {
      f.value = ['Japan'];
    },
  },
);
