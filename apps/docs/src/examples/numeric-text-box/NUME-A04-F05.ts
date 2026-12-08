import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A04-F05',
  'Range and progress indicators',
  'A bar shows where the value sits in its range.',
  [
    ['label', 'Volume'],
    ['min', '0'],
    ['max', '100'],
    ['value', '40'],
    ['range-bar', true],
  ],
);
