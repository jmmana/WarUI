import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A11-F02',
  'Large data sets',
  'A million suggestions are sampled to a few.',
  [
    ['label', 'Pick a number'],
    ['suggestions', '0..1000000..1'],
    ['max-points', '25'],
  ],
);
