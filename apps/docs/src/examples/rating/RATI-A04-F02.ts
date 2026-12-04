import { ratingButtons, ratingExample } from '../../lib/rating-example.js';

type RatingEl = HTMLElement & { value: number };

export default ratingExample(
  'RATI-A04-F02',
  '3-point quick scale',
  'Renders 3 items and updates selection and label cleanly.',
  [],
  [
    ['max', '3'],
    ['show-label', true],
  ],
  {
    configure: () => [
      ['max', '3'],
      ['show-label', true],
      ['value', '2'],
    ],
    props: () => ({ tooltips: ['Low', 'Medium', 'High'] }),
    wire: (element, out) => {
      const rating = element as RatingEl;
      ratingButtons(
        element,
        [1, 2, 3].map((n) => [String(n), () => (rating.value = n)] as const),
      );
      out('Select 1, 2 or 3');
    },
  },
);
