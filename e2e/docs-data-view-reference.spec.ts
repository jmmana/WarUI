import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('DATA-A14-F03 the reference filters, folds long types and counts', async ({ page }) => {
  await page.goto('/components/data-view/DATA-A14-F03/');
  const count = page.getByRole('status').filter({ hasText: 'entries' });
  await expect(count).toHaveText(/^(\d+) of \1 entries$/);
  await page.getByLabel('Filter').fill('PAGESIZE');
  await expect(count).not.toHaveText(/^(\d+) of \1 entries$/);
  await expect(page.locator('[id="api-option-pageSize"]')).toBeVisible();
  await page.getByLabel('Filter').fill('');
  await page.getByLabel('Category').selectOption('event');
  await expect(page.locator('[id="api-event-war-selection-change"]')).toBeAttached();
  await expect(page.locator('[id="api-option-pageSize"]')).toHaveCount(0);
  const fold = page.getByRole('button', { name: 'Show the whole type' }).first();
  await fold.click();
  await expect(page.getByRole('button', { name: 'Show less' }).first()).toHaveAttribute(
    'aria-expanded',
    'true',
  );
});

test('DATA-A14-F03 the API tab lists the events with their types', async ({ page }) => {
  await page.goto('/components/data-view/DATA-A14-F06/');
  const row = page.locator('#api tr', { hasText: 'war-selection-change' }).first();
  await expect(row).toContainText('WarDataViewSelectionChange');
});
