import { choice } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A01-F09',
  'Synchronous first paint',
  'Value, max, size and icon render on the first update with no flash.',
  [choice('size', 'size', 'lg', ['sm', 'md', 'lg'])],
  [
    ['value', '4'],
    ['size', 'lg'],
    ['icon', 'star'],
  ],
  {
    configure: (values) => [
      ['value', '4'],
      ['size', String(values.size)],
      ['icon', 'star'],
    ],
  },
);
