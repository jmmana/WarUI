import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A09-F08',
  'Locale switching at run time',
  'Changing locale re-renders the number.',
  [
    ['label', 'Amount'],
    ['locale', 'es-ES'],
    ['value', '1234.5'],
  ],
);
