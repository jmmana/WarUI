import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A02-F09',
  'Partial and intermediate input',
  'A lone sign or point does not flag an error.',
  [
    ['label', 'Type -'],
    ['allow-intermediate', true],
    ['value', '3'],
  ],
);
