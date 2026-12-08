import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A07-F05',
  'Data as text alternative',
  'The value is read with a custom text alternative.',
  [
    ['label', 'Volume'],
    ['min', '0'],
    ['max', '10'],
    ['value', '7'],
    ['text-alternative', '{value} of 10'],
  ],
);
