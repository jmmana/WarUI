import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A04-F11',
  'Rounding and correction feedback',
  'A corrected value is announced politely.',
  [
    ['label', 'Quantity'],
    ['min', '1'],
    ['max', '10'],
  ],
);
