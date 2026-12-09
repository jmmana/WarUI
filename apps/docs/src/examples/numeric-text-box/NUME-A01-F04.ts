import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A01-F04',
  'Decimal precision and rounding',
  'Typed values are rounded down to two decimals.',
  [
    ['label', 'Amount'],
    ['decimals', '2'],
    ['rounding-mode', 'floor'],
    ['value', '1.5'],
  ],
);
