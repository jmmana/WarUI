import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A02-F05',
  'Units and suffixes',
  'The value shows with a unit.',
  [
    ['label', 'Distance'],
    ['format', 'unit'],
    ['unit', 'kilometer'],
    ['unit-display', 'long'],
    ['locale', 'en-US'],
    ['value', '42'],
  ],
);
