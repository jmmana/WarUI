import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A09-F01',
  'Right-to-left mirroring',
  'The field mirrors in right-to-left.',
  [
    ['label', 'Amount'],
    ['dir', 'rtl'],
    ['value', '1234'],
  ],
);
