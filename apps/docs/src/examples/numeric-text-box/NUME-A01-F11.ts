import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A01-F11',
  'Mouse wheel and drag adjustment',
  'The wheel steps the focused field.',
  [
    ['label', 'Amount'],
    ['wheel', true],
    ['value', '5'],
  ],
);
