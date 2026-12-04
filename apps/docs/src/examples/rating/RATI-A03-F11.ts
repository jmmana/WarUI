import { check } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A03-F11',
  'Score readout',
  'show-label displays value / max, or the tooltip label when one exists.',
  [check('label', 'show-label', true)],
  [
    ['show-label', true],
    ['allow-half', true],
    ['default-value', '4.5'],
  ],
  {
    configure: (values) => [
      ['allow-half', true],
      ['default-value', '4.5'],
      ...(values.label ? [['show-label', true] as const] : []),
    ],
  },
);
