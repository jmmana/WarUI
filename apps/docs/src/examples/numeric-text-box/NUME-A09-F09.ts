import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A09-F09',
  'Currency and unit localisation',
  'Currency follows the locale conventions.',
  [
    ['label', 'Price'],
    ['format', 'currency'],
    ['currency', 'JPY'],
    ['locale', 'ja-JP'],
    ['value', '1500'],
  ],
);
