import { addButtons, ratingExample } from '../../lib/rating-example.js';

type RatingEl = HTMLElement & { value: number; max: number };

export default ratingExample(
  'RATI-A08-F01',
  'Standard Custom Element and custom tag registration',
  'Upgrades idempotently, preserves pre-upgrade properties and emits war-change.',
  [],
  [
    ['value', '3'],
    ['max', '5'],
  ],
  {
    configure: () => [
      ['value', '3'],
      ['max', '5'],
    ],
    wire: (element, out) => {
      const rating = element as RatingEl;
      addButtons(element, [
        [
          'Set Value 4',
          () => {
            rating.value = 4;
            out(`value = ${rating.value}`);
          },
        ],
      ]);
    },
  },
);
