import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A06-F06',
  'Width, size to content and fixed digits',
  'The field fits its digits or its content.',
  [
    ['label', 'Six digits'],
    ['digits', '6'],
    ['value', '123456'],
  ],
);
