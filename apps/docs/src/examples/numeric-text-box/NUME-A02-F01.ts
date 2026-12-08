import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A02-F01',
  'Locale-aware parsing',
  'Text is read with the locale separators.',
  [
    ['label', 'Amount'],
    ['locale', 'fr-FR'],
    ['value', '1234.5'],
  ],
);
