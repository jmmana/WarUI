import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A01-F06',
  'Null and empty value representation',
  'No selection is an empty value. Select a country, then clear it: the log shows the empty value.',
  [
    ['clearable', true],
    ['value', 'Japan'],
  ],
);
