import { actions } from '../../lib/rating-a09.js';
import { ratingExample } from '../../lib/rating-example.js';

type RatingEl = HTMLElement & {
  value: unknown;
  max: unknown;
  size: unknown;
  icon: unknown;
  getValue(): number;
  updateComplete: Promise<unknown>;
};

export default ratingExample(
  'RATI-A09-F04',
  'Fault-tolerant handling of invalid props',
  'Invalid, missing or extreme values normalize deterministically with zero uncaught errors.',
  [],
  [['value', '3']],
  {
    configure: () => [['value', '3']],
    wire: (element, out) => {
      const rating = element as RatingEl;
      const report = async (label: string, apply: () => void) => {
        try {
          apply();
          await rating.updateComplete;
          out(
            `${label}: value ${rating.getValue()}, ${rating.shadowRoot?.querySelectorAll('.item').length} items, size ${element.getAttribute('data-war-size')}, no errors`,
          );
        } catch (error) {
          out(`${label}: FAILED ${String(error)}`);
        }
      };
      actions(element, [
        [
          'Inject Invalid Props',
          () =>
            report('value=NaN, max=0, size=huge, icon=banana', () => {
              rating.value = Number.NaN;
              rating.max = 0;
              rating.size = 'huge';
              rating.icon = 'banana';
            }),
        ],
        [
          'Inject Out-of-Range Value',
          () =>
            report('value=99', () => {
              rating.max = 5;
              rating.value = 99;
            }),
        ],
        [
          'Reset',
          () =>
            report('reset', () => {
              rating.max = 5;
              rating.value = 3;
              rating.size = 'md';
              rating.icon = 'star';
            }),
        ],
      ]);
      out('Inject invalid props');
    },
  },
);
