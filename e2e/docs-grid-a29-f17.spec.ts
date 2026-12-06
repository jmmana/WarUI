import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

const url = '/components/grid/GRID-A29-F17/';

test('values are masked, reveal one cell, log it and re-mask', async ({
  page,
}) => {
  await page.goto(url);
  await expect(page.getByRole('table', { name: 'Customers' })).toBeVisible();
  expect(await page.content()).not.toContain('900-00-0001');
  await page
    .getByRole('button', { name: 'Reveal national ID for row Ada' })
    .click();
  await expect(page.getByRole('table', { name: 'Customers' })).toContainText(
    '900-00-0001',
  );
  expect(await page.content()).not.toContain('900-00-0002');
  await expect(page.getByRole('log')).toContainText('Revealed ssn for row c1');
  await expect(page.getByRole('status')).toContainText(
    'Revealed national ID for row Ada',
  );
});

test('export preview omits sensitive columns unless included', async ({
  page,
}) => {
  await page.goto(url);
  const preview = page.getByLabel('Export and copy preview');
  await expect(preview).toContainText('Ada');
  await expect(preview).not.toContainText('900-00-0001');
  await expect(preview).not.toContainText('National ID');
  await page.getByRole('button', { name: 'Copy selection' }).click();
  await expect(page.getByRole('status')).toContainText(
    'Copied without sensitive columns',
  );
  await page.getByLabel('Include sensitive columns in export').check();
  await expect(page.getByLabel('Export and copy preview')).toContainText(
    '900-00-0001',
  );
});

test('revealMode none offers no reveal buttons', async ({ page }) => {
  await page.goto(url);
  await page.getByLabel('Reveal mode').selectOption('none');
  await expect(page.getByRole('button', { name: /^Reveal / })).toHaveCount(0);
});
