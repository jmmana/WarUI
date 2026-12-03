import { check } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A02-F12',
  'High-DPI and print',
  'Icons stay vector-sharp and keep colors in print preview.',
  [check('print', 'Print preview', false)],
  [
    ['allow-half', true],
    ['default-value', '4.5'],
  ],
  {
    configure: (values) => [
      ['allow-half', true],
      ['default-value', '4.5'],
    ],
    wire: (element) => {
      if (element.ownerDocument.defaultView)
        element.style.colorScheme = 'light';
    },
  },
);
