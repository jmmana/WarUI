import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('changes density while keeping the first visible row anchored', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A25-F05/');
  const readout = page.getByRole('status', { name: 'Density readout' });
  await expect(readout).toContainText('Row height 36px');
  await expect(readout).toContainText('first visible row 5001');
  await page.getByRole('button', { name: 'Compact', exact: true }).click();
  await expect(readout).toContainText('Row height 28px');
  await expect(readout).toContainText('first visible row 5001');
  await page.getByRole('button', { name: 'Comfortable', exact: true }).click();
  await expect(readout).toContainText('Row height 48px');
  await expect(readout).toContainText('first visible row 5001');
  await expect(
    page.getByRole('button', { name: 'Comfortable', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true');
});
