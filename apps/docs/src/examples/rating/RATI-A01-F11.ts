import { check, choice } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A01-F11',
  '320px viewport',
  'The rating shrinks inside a narrow frame with no horizontal overflow.',
  [
    choice('size', 'size', 'lg', ['sm', 'md', 'lg']),
    check('showLabel', 'show-label', true),
  ],
  [
    ['max', '10'],
    ['size', 'lg'],
  ],
  {
    configure: (values) => [
      ['max', '10'],
      ['size', String(values.size)],
      ['default-value', '7'],
      ...(values.showLabel ? ([['show-label', true]] as const) : []),
    ],
  },
);
