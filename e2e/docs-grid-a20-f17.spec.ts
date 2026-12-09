import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('formats the preview per locale and tags the language', async ({ page }) => {
  await page.goto('/components/grid/GRID-A20-F17/');
  const log = page.getByRole('log', { name: 'Export log' });
  await page.getByRole('button', { name: 'Export' }).click();
  await expect(log).toContainText('"1.234,5"');
  await expect(log).toHaveAttribute('lang', 'de-DE');
  await page.getByLabel('Locale').selectOption('en-US');
  await page.getByRole('button', { name: 'Export' }).click();
  await expect(log).toContainText('"1,234.5"');
});
