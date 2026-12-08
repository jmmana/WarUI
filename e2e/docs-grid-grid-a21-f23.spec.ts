import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('State inspector and import/export', async ({ page }) => {
  await page.goto('/components/grid/GRID-A21-F23/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await page.getByRole('columnheader', { name: /Name/ }).first().click();
  await page.getByRole('button', { name: 'Export state' }).click();
  const area = page.getByLabel('State JSON');
  await expect(area).toHaveValue(/warui-grid-state/);
  const text = await area.inputValue();
  await area.fill(text.replace(/"checksum": "[0-9a-f]+"/, '"checksum": "bad"'));
  await page.getByRole('columnheader', { name: /Name/ }).first().click();
  await page.getByRole('columnheader', { name: /Name/ }).first().click();
  await page.getByRole('button', { name: 'Preview import' }).click();
  await expect(page.getByRole('status', { name: 'Inspector status' })).toContainText('CHECKSUM_MISMATCH');
  await page.getByRole('button', { name: 'Apply import' }).click();
  await expect(page.getByRole('status', { name: 'Inspector status' })).toHaveText('Applied');
});
