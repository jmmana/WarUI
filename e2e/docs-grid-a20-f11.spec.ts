import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('previews group rows, totals and exports outline levels', async ({ page }) => {
  await page.goto('/components/grid/GRID-A20-F11/');
  await page.getByRole('button', { name: 'Preview CSV' }).click();
  const log = page.getByRole('log', { name: 'Export log' });
  await expect(log).toContainText('North (2)');
  await expect(log).toContainText('Total North');
  await expect(log).toContainText('Total,');
  await page.getByLabel('Respect collapsed state').check();
  await page.getByRole('button', { name: 'Collapse South' }).click();
  await page.getByRole('button', { name: 'Preview CSV' }).click();
  await expect(log).toContainText('South (2)');
  await expect(log).not.toContainText('South,Alpha');
  const pending = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export XLSX' }).click();
  const file = await pending;
  expect((await readFile(await file.path())).toString()).toContain('outlineLevel="1"');
});
