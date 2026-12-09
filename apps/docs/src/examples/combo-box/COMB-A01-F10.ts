import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A01-F10',
  'Uncontrolled multiple selection',
  'An uncontrolled multiple selection starts from defaultValues and keeps its own state.',
  [['multiple', true]],
  {
    setup: (box) => {
      box.defaultValues = ['Canada', 'Japan'];
    },
  },
);
