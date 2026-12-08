import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A08-F04',
  'Form reset restores the default',
  'Change the value, then press Reset to return to Mexico.',
  [
    ['name', 'country'],
    ['default-value', 'Mexico'],
  ],
  { form: true },
);
