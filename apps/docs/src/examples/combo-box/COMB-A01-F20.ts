import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A01-F20',
  'Native form value and reset',
  'Submit shows the form data; Reset returns to Canada.',
  [
    ['name', 'country'],
    ['default-value', 'Canada'],
  ],
  { form: true },
);
