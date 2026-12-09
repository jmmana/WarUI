import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A08-F02',
  'Form submission by name',
  'Pick a country and press Submit to see it in the form data.',
  [['name', 'country']],
  { form: true },
);
