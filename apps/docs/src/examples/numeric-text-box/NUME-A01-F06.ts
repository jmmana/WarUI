import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A01-F06',
  'Large and precise numbers',
  'Digits are preserved beyond the safe integer range.',
  [
    ['label', 'Account id'],
    ['value-type', 'string'],
    ['exact', '12345678901234567890.123456789'],
  ],
);
