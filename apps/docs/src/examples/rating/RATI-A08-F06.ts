import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A08-F06',
  'SSR attributes hydrate without duplicated nodes',
  'Server attributes value="3.5" and allow-half render at the target rating and stay interactive.',
  [],
  [
    ['value', '3.5'],
    ['max', '5'],
    ['allow-half', true],
  ],
  {
    configure: () => [
      ['value', '3.5'],
      ['max', '5'],
      ['allow-half', true],
    ],
  },
);
