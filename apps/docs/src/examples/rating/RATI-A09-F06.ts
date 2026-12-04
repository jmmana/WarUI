import { createRatingDriver, type WarRating } from '@warlockcode/warui';
import { actions, newRating, runChecks } from '../../lib/rating-a09.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A09-F06',
  'Ergonomic test driver',
  'The driver selects a rating, reads the value, clears it and respects readonly guards.',
  [],
  [['allow-half', true]],
  {
    configure: () => [['allow-half', true]],
    wire: (element, out) => {
      actions(element, [
        [
          'Run Simulated Driver Test Suite',
          async () => {
            const rating = createRatingDriver(element as WarRating);
            const locked = newRating(element, { readonly: true, value: 2 });
            element.parentElement?.append(locked);
            await locked.updateComplete;
            const guarded = createRatingDriver(locked);
            out(
              await runChecks([
                [
                  'select(4) then getValue() is 4',
                  async () => {
                    await rating.select(4);
                    return rating.getValue() === 4;
                  },
                ],
                [
                  'select(3.5) keeps the half step',
                  async () => {
                    await rating.select(3.5);
                    return rating.getValue() === 3.5;
                  },
                ],
                [
                  'clear() resets to 0',
                  async () => {
                    await rating.clear();
                    return rating.getValue() === 0;
                  },
                ],
                [
                  'readonly ignores select()',
                  async () => {
                    await guarded.select(5);
                    return guarded.isReadonly() && guarded.getValue() === 2;
                  },
                ],
              ]),
            );
            locked.remove();
          },
        ],
      ]);
      out('Click "Run Simulated Driver Test Suite"');
    },
  },
);
