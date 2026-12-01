import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('keeps selection by id through eviction and a reorder, and shows the index fallback', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A04-F07/');
  const first = page.getByRole('button', {
    name: 'Select INV-1001',
    exact: true,
  });
  await first.click();
  await expect(first).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Jump to row 100' }).click();
  await expect(
    page.getByRole('button', { name: 'Select INV-1101', exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Evict all blocks' }).click();
  await page.getByRole('button', { name: 'Back to top' }).click();
  await expect(
    page.getByRole('button', { name: 'Select INV-1001', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Server reorders data' }).click();
  await expect(
    page.getByRole('button', { name: 'Select INV-1200', exact: true }),
  ).toHaveAttribute('aria-pressed', 'false');
  await expect(page.getByRole('status', { name: 'Selection' })).toHaveText(
    'Selected: INV-1001 (not loaded)',
  );
  await page.getByLabel('Identity mode').selectOption('index');
  await page
    .getByRole('button', { name: 'Select INV-1001', exact: true })
    .click();
  await page.getByRole('button', { name: 'Server reorders data' }).click();
  await expect(
    page.getByRole('button', { name: 'Select INV-1200', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true');
  await expect(
    page.getByRole('status', { name: 'Identity banner' }),
  ).toContainText('different rows');
});
