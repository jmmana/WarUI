import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A03-F03',
  'Live update while typing',
  'The value updates while typing after a short delay.',
  [
    ['label', 'Amount'],
    ['live-update', true],
    ['debounce', '250'],
  ],
);
