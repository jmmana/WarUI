import { check, choice } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A05-F08',
  'Touch target sizing',
  'In a 360px frame, coarse pointers get larger items; the guide outlines each target and taps are read below.',
  [
    check('guide', 'Touch target guide', true),
    choice('size', 'size', 'md', ['sm', 'md', 'lg']),
  ],
  [
    ['aria-label', 'Touch demo'],
    ['max', '10'],
    ['size', 'md'],
  ],
  {
    configure: (values) => [
      ['aria-label', 'Touch demo'],
      ['max', '10'],
      ['size', String(values['size'])],
    ],
    props: (values) => ({
      style: `max-inline-size:360px;${
        values['guide'] ? 'outline:1px dashed currentColor' : ''
      }`,
    }),
  },
);
