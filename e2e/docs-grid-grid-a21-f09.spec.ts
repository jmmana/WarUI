import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Versioned state envelope', async ({ page }) => {
  await page.goto('/components/grid/GRID-A21-F09/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await page.getByRole('button', { name: 'Apply newer schema' }).click();
  await expect(page.getByRole('status', { name: 'Envelope result' })).toHaveText('SCHEMA_NEWER');
  await page.getByRole('button', { name: 'Apply legacy state without envelope' }).click();
  await expect(page.getByRole('status', { name: 'Envelope result' })).toHaveText('Applied as legacy v0');
  await expect(page.getByRole('status', { name: 'State meta' })).toContainText('"schemaVersion":1');
});
