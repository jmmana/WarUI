import { ratingButtons, ratingExample } from '../../lib/rating-example.js';

type RatingEl = HTMLElement & {
  value: number | null;
  getValue(): number;
};

export default ratingExample(
  'RATI-A04-F05',
  'defaultValue and value sync',
  'Updates the displayed rating and getValue() immediately.',
  [],
  [['default-value', '3']],
  {
    configure: () => [['default-value', '3']],
    wire: (element, out) => {
      const rating = element as RatingEl;
      const report = () => out(`getValue(): ${rating.getValue()}`);
      const apply = (value: number | null) => () => {
        rating.value = value;
        void (
          rating as unknown as { updateComplete: Promise<unknown> }
        ).updateComplete.then(report);
      };
      ratingButtons(element, [
        ['Set Value 5', apply(5)],
        ['Set Value 2', apply(2)],
        ['Reset', apply(null)],
      ]);
      element.addEventListener('war-change', report);
      report();
    },
  },
);
