import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A09-F05',
  'Bidirectional text',
  'Digits keep their direction inside right-to-left text.',
  [
    ['label', 'Amount'],
    ['bidi', 'ltr'],
    ['isolate', true],
    ['value', '1234.5'],
    ['locale', 'ar-EG'],
  ],
);
