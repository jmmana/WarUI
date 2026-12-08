import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A07-F08',
  'Tooltips and hover content',
  'A tooltip shows on hover and on focus.',
  [
    ['label', 'Units'],
    ['tooltip', 'Whole units only'],
    ['show-on-focus', true],
    ['integer', true],
  ],
);
