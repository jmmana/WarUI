import { choice } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A07-F09',
  'RTL half-star precision',
  'Half and full values are selected from the visual half of an item in rtl and emit an accurate numeric war-change value.',
  [choice('dir', 'dir', 'rtl', ['ltr', 'rtl'])],
  [
    ['dir', 'rtl'],
    ['allow-half', true],
  ],
  {
    configure: (values) => [
      ['dir', String(values.dir ?? 'rtl')],
      ['allow-half', true],
    ],
  },
);
