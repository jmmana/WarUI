import { choice } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A07-F11',
  'Numeric score in RTL',
  'The 4 / 5 readout keeps its order and stays legible in ltr and rtl, including decimals.',
  [choice('dir', 'dir', 'rtl', ['ltr', 'rtl'])],
  [
    ['dir', 'rtl'],
    ['default-value', '3.5'],
    ['allow-half', true],
    ['show-label', true],
  ],
  {
    configure: (values) => [
      ['dir', String(values.dir ?? 'rtl')],
      ['default-value', '3.5'],
      ['allow-half', true],
      ['show-label', true],
    ],
  },
);
