import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A03-F04',
  'Select all on focus and caret rules',
  'The text is selected on focus.',
  [
    ['label', 'Amount'],
    ['select-on-focus', true],
    ['value', '12345'],
  ],
);
