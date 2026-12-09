import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A02-F02',
  'Display formatting',
  'Grouping shows when blurred and the raw value when focused.',
  [
    ['label', 'Amount'],
    ['format', 'decimal'],
    ['locale', 'en-US'],
    ['value', '1234567.891'],
  ],
);
