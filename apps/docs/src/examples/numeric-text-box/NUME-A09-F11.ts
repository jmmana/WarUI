import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A09-F11',
  'Pseudo-locale and layout testing',
  'Accented, longer messages reveal layout limits.',
  [
    ['label', 'Pseudo'],
    ['pseudo-locale', true],
    ['show-spinners', true],
    ['clearable', true],
    ['value', '3'],
  ],
);
