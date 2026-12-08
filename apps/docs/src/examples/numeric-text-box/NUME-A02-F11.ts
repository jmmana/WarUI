import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A02-F11',
  'Digit systems and non-Latin numerals',
  'Digits show in the chosen numbering system and are parsed back.',
  [
    ['label', 'Amount'],
    ['locale', 'ar'],
    ['numbering-system', 'arab'],
    ['value', '1234'],
  ],
);
