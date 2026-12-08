import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A04-F07',
  'Success and valid indicators',
  'A check mark shows when the value is valid.',
  [
    ['label', 'Age'],
    ['min', '0'],
    ['max', '120'],
    ['value', '30'],
    ['show-valid', true],
  ],
);
