import { expect, test, type Page } from '@playwright/test';

const PICKER =
  '/packages/components/src/components/date-time-picker/war-date-time-picker.ts';

/** Opens a time picker built from the component entry alone, with no plugin import. */
async function openTimePicker(page: Page) {
  await page.goto('/e2e/fixtures/war-date-time-picker.html');
  // The dev server may reload the page once while it prepares dependencies.
  await page.waitForLoadState('networkidle');
  await page.evaluate(
    async ([path]) => {
      await import(/* @vite-ignore */ path as string);
      await customElements.whenDefined('war-date-time-picker');
      const el = document.createElement('war-date-time-picker');
      Object.assign(el, {
        mode: 'time',
        valueType: 'plain-time',
        label: 'Time',
        locale: 'en-GB',
        defaultValue: '10:00',
      });
      document.body.replaceChildren(el);
      await el.updateComplete;
    },
    [PICKER] as const,
  );
  await page.locator('war-date-time-picker [part=trigger]').click();
}

const minute = (page: Page, index: number) =>
  page
    .locator('war-date-time-picker [aria-label=Minutes] [role=option]')
    .nth(index);
const getTime = (page: Page) =>
  page.evaluate(() =>
    document.querySelector('war-date-time-picker')!.getTime(),
  );

test('Up and Down move through a time column and Enter takes the value', async ({
  page,
}) => {
  await openTimePicker(page);
  await minute(page, 0).focus();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await expect(minute(page, 2)).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await expect(minute(page, 1)).toBeFocused();
  await page.keyboard.press('Enter');
  expect(await getTime(page)).toBe('10:01:00');
});

test('a column key pressed before the column code arrives is not lost', async ({
  page,
}) => {
  let release = () => {};
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(/features\/time-panel\.ts/, async (route) => {
    await held;
    await route.continue();
  });
  await openTimePicker(page);
  await minute(page, 0).focus();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await expect(minute(page, 0)).toBeFocused();
  release();
  await expect(minute(page, 2)).toBeFocused();
});
