import { choice } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A06-F06',
  'Size variants',
  'Scales rating icons, spacing, and label size immediately.',
  [choice('size', 'size', 'md', ['sm', 'md', 'lg'])],
  [
    ['size', 'md'],
    ['show-label', true],
    ['default-value', '3'],
  ],
  {
    configure: (values) => [
      ['size', String(values.size)],
      ['show-label', true],
      ['default-value', '3'],
    ],
  },
);
