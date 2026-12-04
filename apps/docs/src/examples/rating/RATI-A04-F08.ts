import { ratingButtons, ratingExample } from '../../lib/rating-example.js';

type RatingEl = HTMLElement & {
  value: number;
  getValue(): number;
  updateComplete: Promise<unknown>;
};

export default ratingExample(
  'RATI-A04-F08',
  'Out-of-range clamping',
  'Clamps values safely into 0..5 without throwing or adding extra items.',
  [],
  [
    ['max', '5'],
    ['value', '3'],
  ],
  {
    configure: () => [
      ['max', '5'],
      ['value', '3'],
    ],
    wire: (element, out) => {
      const rating = element as RatingEl;
      const set = (n: number) => () => {
        rating.value = n;
        void rating.updateComplete.then(() =>
          out(`requested ${n}, clamped value: ${rating.getValue()}`),
        );
      };
      ratingButtons(element, [
        ['Set -1', set(-1)],
        ['Set 3', set(3)],
        ['Set 8', set(8)],
      ]);
      out('clamped value: 3');
    },
  },
);
