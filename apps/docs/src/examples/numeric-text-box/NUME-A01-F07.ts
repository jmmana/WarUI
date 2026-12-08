import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A01-F07',
  'Default, initial and reset value',
  'An empty field starts at its default value and reset() restores it.',
  [
    ['label', 'Amount'],
    ['default-value', '5'],
  ],
);
