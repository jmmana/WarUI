import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('re-renders grid chrome per locale and shows raw keys', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A24-F01/');
  const root = page.locator('[data-war-grid-root]');
  await expect(page.getByRole('button', { name: 'Next' })).toBeVisible();
  await expect(root).toHaveAttribute('lang', 'en-US');
  await page.getByLabel('Locale').selectOption('de-DE');
  await expect(page.getByRole('button', { name: 'Weiter' })).toBeVisible();
  await expect(page.getByPlaceholder('Produkte filtern')).toBeVisible();
  await expect(root).toHaveAttribute('lang', 'de-DE');
  await page.getByRole('button', { name: 'Weiter' }).click();
  await expect(page.getByRole('status', { name: 'Page status' })).toContainText(
    'Seite 2 von 5',
  );
  await expect(
    page.getByRole('columnheader', { name: /Produkt/ }),
  ).toBeVisible();
  await page.getByLabel('Show raw string keys').check();
  await expect(page.getByRole('button', { name: 'pager.next' })).toBeVisible();
});
