import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A07-F10',
  'Reduced motion',
  'Count-up motion is skipped when reduced.',
  [
    ['label', 'Motion'],
    ['animate', true],
    ['motion', 'auto'],
    ['show-spinners', true],
    ['step', '50'],
    ['value', '0'],
  ],
);
