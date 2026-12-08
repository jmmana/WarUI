import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A05-F01',
  'Native form participation',
  'The value is sent with the form in the chosen format.',
  [
    ['label', 'Price'],
    ['name', 'price'],
    ['value', '12.5'],
    ['decimals', '2'],
    ['submit-format', 'minor'],
  ],
);
