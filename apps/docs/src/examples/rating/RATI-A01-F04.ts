import { check } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A01-F04',
  'Clearing on repeat click',
  'Clicking the active value clears to 0 only when allow-clear is not false.',
  [check('allowClear', 'allow-clear', true)],
  [['default-value', '4']],
  {
    configure: (values) => [
      ['allow-clear', String(values.allowClear)],
      ['default-value', '4'],
    ],
  },
);
