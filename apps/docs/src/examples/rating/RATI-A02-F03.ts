import { choice } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A02-F03',
  'Heart favorites',
  'Hearts render cleanly and allow-clear toggles the value off.',
  [choice('clear', 'allow-clear', 'true', ['true', 'false'])],
  [
    ['icon', 'heart'],
    ['allow-clear', 'true'],
  ],
  {
    configure: (values) => [
      ['icon', 'heart'],
      ['allow-clear', String(values.clear)],
      ['default-value', '3'],
    ],
  },
);
