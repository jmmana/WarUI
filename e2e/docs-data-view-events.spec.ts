import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('DATA-A14-F06 the log follows the events, filters and pauses them', async ({ page }) => {
  await page.goto('/components/data-view/DATA-A14-F06/');
  const view = page.locator('war-data-view');
  await expect(view.locator('[data-war-row]').first()).toBeVisible();
  const log = page.getByRole('log', { name: 'Events' });
  await expect(log).toHaveAttribute('aria-live', 'off');
  await page.getByRole('button', { name: 'Clear log' }).click();
  await view.locator('[data-war-row]').nth(1).click();
  const names = async () =>
    (await log.locator('li').allTextContents()).map((text) => text.split(' ')[0]);
  await expect.poll(names).toEqual(['war-selection-change', 'war-item-click']);
  await page.getByLabel('Expand payloads').check();
  await expect(log.locator('pre').first()).toContainText('"keys"');
  await page.getByLabel('Sorting').uncheck();
  await page.getByRole('button', { name: 'Sort by price (application)' }).click();
  await expect(page.getByText(/filtered out 1/)).toBeVisible();
  await page.getByLabel('Pause log').check();
  await view.locator('[data-war-row]').first().click();
  await expect.poll(names).toEqual(['war-selection-change', 'war-item-click']);
});
