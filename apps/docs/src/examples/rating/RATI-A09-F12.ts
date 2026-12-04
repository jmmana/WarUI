import { createRatingDriver, type WarRating } from '@warlockcode/warui';
import { actions, runChecks } from '../../lib/rating-a09.js';
import { ratingExample } from '../../lib/rating-example.js';

/** Playwright recipe shown in the docs; it uses the host and data-war-* only. */
export const playwrightRecipe = `const rating = page.locator('war-rating');
await rating.focus();
await rating.press('ArrowUp');
await expect(rating).toHaveAttribute('data-war-value', '1');
await expect(rating).toHaveAttribute('data-war-readonly', 'false');`;

export default ratingExample(
  'RATI-A09-F12',
  'End-to-end recipes for Shadow DOM ratings',
  'Every recipe step selects, asserts data-war-value, clears and checks readonly without internal class names.',
  [],
  [['allow-half', true]],
  {
    configure: () => [['allow-half', true]],
    wire: (element, out) => {
      actions(element, [
        [
          'Run E2E Recipe Demo',
          async () => {
            const rating = element as WarRating;
            const driver = createRatingDriver(rating);
            const events: number[] = [];
            const record = (event: Event) =>
              events.push(
                (event as CustomEvent<{ value: number }>).detail.value,
              );
            rating.addEventListener('war-change', record);
            out(
              await runChecks([
                [
                  'select(3.5) sets data-war-value="3.5"',
                  async () => {
                    await driver.select(3.5);
                    return element.getAttribute('data-war-value') === '3.5';
                  },
                ],
                ['war-change reported 3.5', () => events.at(-1) === 3.5],
                [
                  'clear() sets data-war-value="0"',
                  async () => {
                    await driver.clear();
                    return element.getAttribute('data-war-value') === '0';
                  },
                ],
                [
                  'readonly blocks select()',
                  async () => {
                    rating.readonly = true;
                    await rating.updateComplete;
                    const ok = !(await driver.select(4)) && driver.isReadonly();
                    rating.readonly = false;
                    await rating.updateComplete;
                    return ok;
                  },
                ],
              ]),
            );
            rating.removeEventListener('war-change', record);
          },
        ],
      ]);
      out('Click "Run E2E Recipe Demo"');
    },
  },
);
