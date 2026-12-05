import { choice } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A07-F06',
  'Bidirectional label safety',
  'A mixed Arabic and English label is isolated, so items and label keep their alignment in ltr, rtl and auto.',
  [choice('dir', 'dir', 'auto', ['ltr', 'rtl', 'auto'])],
  [
    ['dir', 'auto'],
    ['default-value', '5'],
    ['show-label', true],
  ],
  {
    configure: (values) => [
      ['dir', String(values.dir ?? 'auto')],
      ['default-value', '5'],
      ['show-label', true],
    ],
    props: () => ({
      tooltips: ['', '', '', '', 'ممتاز - Excellent 5/5'],
    }),
  },
);
