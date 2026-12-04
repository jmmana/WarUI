import { check } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A08-F03',
  'Angular bindings and warChange output',
  'Bound value, max and allowHalf update the rating and the warChange payload is typed.',
  [check('allowHalf', 'allowHalf', true)],
  [
    ['value', '3.5'],
    ['max', '5'],
    ['allow-half', true],
  ],
  {
    configure: (values) => [
      ['value', '3.5'],
      ['max', '5'],
      ...(values.allowHalf ? ([['allow-half', true]] as const) : []),
    ],
  },
);
