import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A08-F06',
  'Required field',
  'Press Submit while empty: the browser blocks it with its validation message.',
  [
    ['name', 'country'],
    ['required', true],
  ],
  { form: true },
);
