import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A05-F04',
  'Programmatic API',
  'setValue(), stepBy(), clear(), validate() and reset() drive the field.',
  [
    ['label', 'Amount'],
    ['min', '0'],
    ['max', '10'],
  ],
);
