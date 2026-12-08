import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A03-F09',
  'Calculator expressions',
  'Type 2*(3+4) and get 14 on commit.',
  [
    ['label', 'Expression'],
    ['allow-expressions', true],
  ],
);
