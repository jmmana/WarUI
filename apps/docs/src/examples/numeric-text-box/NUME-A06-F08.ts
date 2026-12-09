import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A06-F08',
  'Colour for sign and thresholds',
  'Sign and threshold bands tint the value.',
  [
    ['label', 'Balance'],
    ['sign-colors', true],
    ['thresholds', '50, 90'],
    ['value', '-12'],
  ],
);
