import { ratingButtons, ratingExample } from '../../lib/rating-example.js';

type RatingEl = HTMLElement & {
  setValue(value: number): void;
  getValue(): number;
  updateComplete: Promise<unknown>;
};

export default ratingExample(
  'RATI-A04-F10',
  'Programmatic updates',
  'Updates filled items, getValue() and the readout immediately.',
  [],
  [['show-label', true]],
  {
    configure: () => [['show-label', true]],
    wire: (element, out) => {
      const rating = element as RatingEl;
      const set = (n: number) => () => {
        rating.setValue(n);
        void rating.updateComplete.then(() =>
          out(`getValue(): ${rating.getValue()}`),
        );
      };
      ratingButtons(element, [
        ['Set 1', set(1)],
        ['Set 3', set(3)],
        ['Set 5', set(5)],
        ['Clear 0', set(0)],
      ]);
      out('getValue(): 0');
    },
  },
);
