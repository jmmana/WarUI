import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A05-F11',
  'Analytics-free usage hooks',
  'Counters stay in memory and are never sent.',
  [
    ['label', 'Counted field'],
    ['interaction', true],
    ['show-spinners', true],
    ['value', '1'],
  ],
);
