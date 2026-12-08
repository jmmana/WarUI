import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A06-F12',
  'Caption and counter content',
  'A caption and the allowed range appear below.',
  [
    ['label', 'Guests'],
    ['caption', 'Per room'],
    ['show-range', true],
    ['min', '1'],
    ['max', '9'],
    ['value', '2'],
  ],
);
