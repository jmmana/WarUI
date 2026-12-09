import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A01-F13',
  'Clear button',
  'The clear button empties the selection and logs the change.',
  [
    ['clearable', true],
    ['default-value', 'Japan'],
  ],
);
