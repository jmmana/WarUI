import { choice } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A01-F02',
  'Scale maximum',
  'Renders max items and clamps the value when max is lowered.',
  [choice('max', 'max', '5', ['3', '5', '7', '10'])],
  [
    ['max', '5'],
    ['default-value', '4'],
  ],
  {
    configure: (values) => [
      ['max', String(values.max)],
      ['default-value', '4'],
    ],
  },
);
