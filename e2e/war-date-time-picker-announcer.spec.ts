import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const PICKER =
  '/packages/components/src/components/date-time-picker/war-date-time-picker.ts';

/** Puts an inline picker on the page; what its app announcer hears is kept on the body. */
async function mount(page: Page, external: boolean) {
  await page.goto('/e2e/fixtures/war-date-time-picker.html');
  // The dev server may reload the page once while it prepares dependencies.
  await page.waitForLoadState('networkidle');
  await page.evaluate(
    async ([path, isExternal]) => {
      await import(/* @vite-ignore */ path as string);
      await customElements.whenDefined('war-date-time-picker');
      const el = document.createElement('war-date-time-picker');
      const hear = (text: string) => (document.body.dataset['heard'] = text);
      Object.assign(el, {
        mode: 'date',
        lang: 'en-US',
        label: 'Stay',
        display: 'inline',
        announce: true,
        selection: 'range',
        viewDate: Date.UTC(2024, 2, 15, 12),
        onAnnounce: ({ type, message }: { type: string; message: string }) =>
          `${type}: ${message}`,
        ...(isExternal
          ? {
              announcer: {
                announce: (a: { message: string }) => hear(a.message),
              },
            }
          : {}),
      });
      document.body.replaceChildren(el);
      await el.updateComplete;
    },
    [PICKER, external] as const,
  );
}

const picker = (page: Page) => page.locator('war-date-time-picker');
const day = (page: Page, iso: string) =>
  picker(page).locator(`[data-day="${iso}"]`);

/** Picks two days once the lazy announcer has had time to arrive. */
async function pickRange(page: Page) {
  await page.waitForLoadState('networkidle');
  await day(page, '2024-03-04').click();
  await day(page, '2024-03-08').click();
}

test('the live region says what the interceptor returns, in the accessibility tree', async ({
  page,
}) => {
  await mount(page, false);
  await pickRange(page);
  await expect(
    picker(page)
      .getByRole('status')
      .filter({ hasText: 'range: Range selected from' }),
  ).toHaveCount(1);
  const violations = (
    await new AxeBuilder({ page }).include('war-date-time-picker').analyze()
  ).violations;
  expect(violations.map((v) => v.id)).toEqual([]);
});

test('an app announcer hears the message and the picker draws no region', async ({
  page,
}) => {
  await mount(page, true);
  await pickRange(page);
  await expect
    .poll(() => page.evaluate(() => document.body.dataset['heard'] ?? ''))
    .toContain('range: Range selected from');
  await expect(picker(page).locator('[part=live]')).toHaveCount(0);
});
