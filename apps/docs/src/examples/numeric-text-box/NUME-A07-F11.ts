import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A07-F11',
  'Touch and magnification',
  'Targets grow to at least 48 pixels.',
  [
    ['label', 'Touch'],
    ['touch-targets', 'on'],
    ['show-spinners', true],
    ['value', '2'],
  ],
);
