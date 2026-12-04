import { actions } from '../../lib/rating-a09.js';
import { ratingExample } from '../../lib/rating-example.js';

type RatingEl = HTMLElement & {
  value: number;
  allowHalf: boolean;
  readonly: boolean;
  disabled: boolean;
  getValue(): number;
  updateComplete: Promise<unknown>;
};

export default ratingExample(
  'RATI-A09-F11',
  'Rapid rating and state-change stress test',
  'Every cycle resolves deterministically with zero errors and exact attribute parity.',
  [],
  [['max', '10']],
  {
    configure: () => [['max', '10']],
    wire: (element, out) => {
      const rating = element as RatingEl;
      actions(element, [
        [
          'Run 50 Rapid Cycles',
          async () => {
            let seed = 2273;
            const random = () => {
              seed = (seed * 1664525 + 1013904223) % 4294967296;
              return seed / 4294967296;
            };
            let failures = 0;
            for (let i = 0; i < 50; i++) {
              rating.allowHalf = random() > 0.5;
              rating.readonly = random() > 0.7;
              rating.disabled = random() > 0.8;
              rating.value = Math.floor(random() * 14) - 2;
              await rating.updateComplete;
              if (
                element.getAttribute('data-war-value') !==
                  String(rating.getValue()) ||
                element.getAttribute('data-war-readonly') !==
                  String(rating.readonly) ||
                element.getAttribute('data-war-disabled') !==
                  String(rating.disabled)
              )
                failures++;
            }
            rating.readonly = false;
            rating.disabled = false;
            await rating.updateComplete;
            out(
              `50 cycles, ${failures} invariant failures, control interactive again`,
            );
          },
        ],
      ]);
      out('Click "Run 50 Rapid Cycles"');
    },
  },
);
