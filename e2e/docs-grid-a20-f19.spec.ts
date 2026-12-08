import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('announces validation errors and applies the selected commit policy', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A20-F19/');
  await expect(page.getByText('2 valid, 2 invalid')).toBeVisible();
  await expect(
    page.locator('[role="gridcell"][aria-invalid="true"]'),
  ).toHaveCount(2);
  await page.getByRole('button', { name: 'Commit import' }).click();
  await expect(page.getByText('0 rows imported')).toBeVisible();
  await page.getByLabel('Invalid row policy').selectOption('skip');
  await page.getByRole('button', { name: 'Commit import' }).click();
  await expect(page.getByText('2 rows imported')).toBeVisible();
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download error report' }).click();
  const file = await pending;
  expect(await readFile(await file.path(), 'utf8')).toContain(
    `3,"'price","'Value is outside the allowed range."`,
  );
});
