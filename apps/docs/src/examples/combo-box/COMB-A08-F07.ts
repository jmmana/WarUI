import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A08-F07',
  'Minimum and Maximum Selection Count',
  'Between two and three countries are required.',
  [
    ['multiple', true],
    ['min-selected', '2'],
    ['max-selected', '3'],
    ['required', true],
    ['name', 'countries'],
  ],
  { form: true },
);
