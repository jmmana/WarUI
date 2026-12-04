import { check } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

type RatingEl = HTMLElement & {
  getValue(): number;
  updateComplete: Promise<unknown>;
};

export default ratingExample(
  'RATI-A04-F09',
  'Half-step normalization',
  'Normalizes to a whole step when allow-half is false and allows 3.5 when true.',
  [check('half', 'allow-half')],
  [['value', '3.5']],
  {
    configure: (values) => [
      ['value', '3.5'],
      ...(values.half ? ([['allow-half', true]] as const) : []),
    ],
    wire: (element, out) => {
      const rating = element as RatingEl;
      void rating.updateComplete.then(() => out(`value: ${rating.getValue()}`));
    },
  },
);
