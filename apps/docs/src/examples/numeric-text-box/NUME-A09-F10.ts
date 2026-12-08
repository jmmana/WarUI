import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A09-F10',
  'Locale-aware sorting and labels',
  'Compact labels and numeric collation by locale.',
  [
    ['label', 'Followers'],
    ['abbreviate', true],
    ['locale', 'en-US'],
    ['value', '12500'],
  ],
);
