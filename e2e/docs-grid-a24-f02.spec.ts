import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('falls back from fr-CA to fr to English and reports missing keys', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A24-F02/');
  const strings = page.getByRole('grid', { name: 'Translated strings' });
  await expect(strings).toContainText('Suivant (CA)');
  await expect(strings).toContainText('Effacer le tri');
  await page.getByLabel('Enable fr catalog').uncheck();
  await expect(strings).toContainText('Clear sort');
  const log = page.getByRole('list', { name: 'Missing-key log' });
  await expect(log).toContainText('sort.clear');
  await page.getByLabel('Strict mode').check();
  await expect(strings).toContainText('⟦sort.clear⟧');
});
