import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Deterministic canonical serialization', async ({ page }) => {
  await page.goto('/components/grid/GRID-A21-F08/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  const hash = page.getByRole('status', { name: 'State hash' });
  await expect(hash).toHaveText(/^[0-9a-f]{64}$/);
  const before = await hash.textContent();
  await expect(page.getByRole('status', { name: 'Shuffled equality' })).toHaveText('Equal');
  await page.getByRole('columnheader', { name: /Name/ }).first().click();
  await expect(hash).not.toHaveText(before ?? '');
});
