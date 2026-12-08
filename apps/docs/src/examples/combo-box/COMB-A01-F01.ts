import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A01-F01',
  'Uncontrolled selection with a default value',
  'The field starts on Germany and keeps its own selection; the log shows each change.',
  [['default-value', 'Germany']],
);
