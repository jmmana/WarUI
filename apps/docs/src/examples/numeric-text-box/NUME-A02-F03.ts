import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A02-F03',
  'Currency format',
  'The value shows as a currency.',
  [
    ['label', 'Price'],
    ['format', 'currency'],
    ['currency', 'EUR'],
    ['locale', 'de-DE'],
    ['value', '1234.5'],
  ],
);
