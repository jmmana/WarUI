import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A03-F12',
  'Mobile keyboards',
  'The inputmode and enterkeyhint pick the mobile keyboard.',
  [
    ['label', 'Amount'],
    ['inputmode', 'decimal'],
    ['enterkeyhint', 'done'],
  ],
);
