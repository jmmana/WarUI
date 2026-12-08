import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A06-F03',
  'Alignment and tabular digits',
  'Digits are right aligned in tabular figures.',
  [
    ['label', 'Amount'],
    ['align', 'end'],
    ['tabular-nums', true],
    ['value', '1234.5'],
  ],
);
