import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A03-F10',
  'Quick shortcuts such as k and m',
  'Typing 2k gives 2000 and 1.5m gives 1500000.',
  [
    ['label', 'Amount'],
    ['shortcuts', true],
  ],
);
