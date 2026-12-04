import { ratingButtons, ratingExample } from '../../lib/rating-example.js';

type RatingEl = HTMLElement & { value: number };

export default ratingExample(
  'RATI-A04-F01',
  '10-point scale',
  'Selects any value from 0 to 10 cleanly and emits war-change.',
  [],
  [
    ['max', '10'],
    ['value', '8'],
  ],
  {
    configure: () => [
      ['max', '10'],
      ['value', '8'],
    ],
    wire: (element, out) => {
      const rating = element as RatingEl;
      ratingButtons(
        element,
        [0, 5, 8, 10].map(
          (n) => [String(n), () => (rating.value = n)] as const,
        ),
      );
      out('Pick a value from 0 to 10');
    },
  },
);
