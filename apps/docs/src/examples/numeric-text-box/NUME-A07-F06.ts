import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A07-F06',
  'Item-level semantics',
  'Position and set size are exposed to assistive technology.',
  [
    ['label', 'Seat'],
    ['aria-posinset', '2'],
    ['aria-setsize', '5'],
    ['value', '1'],
  ],
);
