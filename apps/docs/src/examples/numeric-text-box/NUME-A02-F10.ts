import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A02-F10',
  'Negative numbers and sign rules',
  'Negative signs are removed when negatives are not allowed.',
  [
    ['label', 'Quantity'],
    ['allow-negative', 'false'],
  ],
);
