import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A01-F08',
  'Null, zero and empty handling',
  'Empty is null, zero stays zero.',
  [
    ['label', 'Quantity'],
    ['value', '0'],
  ],
);
