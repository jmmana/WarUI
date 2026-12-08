import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A01-F02',
  'Minimum and maximum',
  'Committed values are clamped.',
  [
    ['label', 'Quantity'],
    ['min', '0'],
    ['max', '10'],
  ],
);
