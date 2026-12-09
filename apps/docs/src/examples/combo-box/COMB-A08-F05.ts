import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A08-F05',
  'Form-Associated Custom Element Lifecycle',
  'The element is form associated: it submits, resets to its default and is disabled by a fieldset.',
  [
    ['name', 'country'],
    ['default-value', 'Japan'],
  ],
  { form: true },
);
