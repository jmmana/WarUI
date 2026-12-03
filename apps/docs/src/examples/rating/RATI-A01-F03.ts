import { check } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A01-F03',
  'Half-step precision',
  'Half values are accepted only when allow-half is on; otherwise they snap to whole steps.',
  [check('allowHalf', 'allow-half', true)],
  [
    ['allow-half', true],
    ['default-value', '3.5'],
  ],
  {
    configure: (values) => [
      ...(values.allowHalf ? ([['allow-half', true]] as const) : []),
      ['default-value', '3.5'],
    ],
  },
);
