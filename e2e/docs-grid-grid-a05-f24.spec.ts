import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Custom operators and translator extensions', async ({ page }) => {
  await page.goto('/components/grid/GRID-A05-F24/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await expect(page.getByRole('status', { name: 'Translation result' })).toHaveText('Translated');
  await expect(page.getByText('ST_DWithin("age"').first()).toBeVisible();
  await page.getByLabel('Translator').selectOption('odata');
  await expect(page.getByRole('status', { name: 'Translation result' })).toHaveText('OPERATOR_UNSUPPORTED_BY_TRANSLATOR');
  await page.getByLabel('Register OData implementation').check();
  await expect(page.getByRole('status', { name: 'Translation result' })).toHaveText('Translated');
});
