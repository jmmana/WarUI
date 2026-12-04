import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A03-F09',
  'Keyboard half steps',
  'ArrowRight and ArrowLeft move the value in 0.5 steps.',
  [],
  [
    ['allow-half', true],
    ['max', '5'],
  ],
  {
    configure: () => [
      ['allow-half', true],
      ['max', '5'],
    ],
    wire: (_element, out) =>
      out('Focus the rating and press ArrowRight / ArrowLeft'),
  },
);
