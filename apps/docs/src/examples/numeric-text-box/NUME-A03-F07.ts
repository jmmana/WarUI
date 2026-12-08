import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A03-F07',
  'Clear and reset controls',
  'A clear button empties the field.',
  [
    ['label', 'Amount'],
    ['clearable', true],
    ['value', '12'],
  ],
);
