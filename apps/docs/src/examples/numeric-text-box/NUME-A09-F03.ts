import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A09-F03',
  'Locale number formatting',
  'The number is formatted by the field locale.',
  [
    ['label', 'Amount'],
    ['locale', 'de-DE'],
    ['value', '1234567.89'],
  ],
);
