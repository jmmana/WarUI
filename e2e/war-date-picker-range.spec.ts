import { expect, test, type Page } from '@playwright/test';

const PICKER =
  '/packages/components/src/components/date-picker/war-date-picker.ts';

async function open(page: Page, attributes: string) {
  await page.goto('/e2e/fixtures/war-date-time-picker.html');
  // The dev server may reload the page once while it prepares dependencies.
  await page.waitForLoadState('networkidle');
  await page.evaluate(
    async ([path, markup]) => {
      await import(/* @vite-ignore */ path!);
      await customElements.whenDefined('war-date-picker');
      document.body.innerHTML = `<war-date-picker label="When" lang="en" selection-mode="range" hour-cycle="h23" ${markup}></war-date-picker>`;
    },
    [PICKER, attributes],
  );
  await page.locator('war-date-picker [part=toggle]').click();
  await expect(page.getByRole('tab', { name: 'Start time' })).toBeVisible();
}

const value = (page: Page) =>
  page.evaluate(() => document.querySelector('war-date-picker')!.value);
const hour = (page: Page, label: string) =>
  page
    .locator('war-date-picker .column')
    .first()
    .getByRole('option', { name: label, exact: true });

test('a time range is edited end by end', async ({ page }) => {
  await open(page, 'mode="time" min-duration="30" value="09:00/17:30"');
  await expect(page.locator('war-date-picker [part=input]')).toHaveValue(
    '09:00 – 17:30',
  );
  await page.getByRole('tab', { name: 'End time' }).click();
  await expect(hour(page, '08')).toBeDisabled();
  await hour(page, '18').click();
  expect(await value(page)).toBe('09:00/18:30');
  await page.getByRole('tab', { name: 'End time' }).press('ArrowLeft');
  await expect(page.getByRole('tab', { name: 'Start time' })).toBeFocused();
  await hour(page, '20').click();
  expect(await value(page)).toBe('20:00/20:30');
  await expect(page.locator('war-date-picker [part=duration]')).toContainText(
    '30m',
  );
});

test('two days make a range with their own times', async ({ page }) => {
  await open(
    page,
    'mode="datetime" min="2026-05-01" max="2026-05-31" default-start-time="10:00" default-end-time="18:00"',
  );
  await page.locator('war-date-picker [data-date="2026-05-03"]').click();
  await page.locator('war-date-picker [data-date="2026-05-07"]').click();
  expect(await value(page)).toBe('2026-05-03T10:00/2026-05-07T18:00');
});

test('the form sends the value as start/end, open or closed', async ({
  page,
}) => {
  await open(page, 'mode="time" name="hours" value="09:00/"');
  const sent = () =>
    page.evaluate(() => {
      let form = document.querySelector('form');
      if (!form) {
        form = document.body.appendChild(document.createElement('form'));
        form.append(document.querySelector('war-date-picker')!);
      }
      return new FormData(form).get('hours');
    });
  await expect.poll(sent).toBe('09:00/');
  await page.evaluate(() => {
    document.querySelector('war-date-picker')!.value = '09:00/11:00';
  });
  await expect.poll(sent).toBe('09:00/11:00');
});
