import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('proposes types, accepts an override and loads the rows', async ({
  page,
  browserName,
}) => {
  await page.goto('/components/grid/GRID-A20-F41/');
  const review = page.getByRole('grid', { name: 'Proposed types' });
  await expect(review).toBeVisible();
  await expect(review).toHaveAttribute('aria-rowcount', '6');
  await expect(page.getByLabel('Type of Joined')).toHaveValue('date');
  await expect(page.getByLabel('Type of Amount')).toHaveValue('number');
  await expect(page.getByLabel('Type of Active')).toHaveValue('boolean');
  await expect(page.getByLabel('Type of Zip code')).toHaveValue('string');
  await expect(review).toContainText('high (');
  const preview = page.getByRole('status', { name: 'Import preview' });
  await expect(preview).toContainText('12 valid rows, 0 with errors');

  await page.getByLabel('Sample file').selectOption('messy');
  await expect(page.getByLabel('Type of Amount')).toHaveValue('number');
  await expect(preview).toContainText('1 with errors');
  await page.getByLabel('Type of Amount').selectOption('string');
  await expect(preview).toContainText('12 valid rows, 0 with errors');

  await page.getByLabel('Sample file').selectOption('de');
  await page.getByLabel('Locale').selectOption('de-DE');
  await expect(page.getByLabel('Type of Amount')).toHaveValue('number');
  await page.getByLabel('Infer types').uncheck();
  await expect(page.getByLabel('Type of Amount')).toHaveCount(0);
  await page.getByLabel('Infer types').check();

  await page.getByRole('button', { name: 'Load' }).click();
  await expect(
    page.getByRole('grid', { name: 'Imported rows' }),
  ).toHaveAttribute('aria-rowcount', '13');
  if (browserName === 'firefox') return;
  expect(
    (await new AxeBuilder({ page }).setLegacyMode().analyze()).violations.filter(
      (v) => v.impact === 'serious' || v.impact === 'critical',
    ),
  ).toEqual([]);
});
