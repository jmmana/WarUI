import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('User confirmation for mutations', async ({ page }) => {
  await page.goto('/components/grid/GRID-A27-F09/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await page.getByRole('button', { name: 'AI renames person 1' }).click();
  await expect(
    page.getByRole('status', { name: 'Mutation preview' }),
  ).toContainText('1.name:');
  await page.getByRole('button', { name: 'Reject change' }).click();
  await expect(
    page.getByRole('status', { name: 'Mutation result' }),
  ).toHaveText('REJECTED');
  await expect(page.getByText('Renamed by AI')).toHaveCount(0);
  await page.getByRole('button', { name: 'AI renames person 1' }).click();
  await page.getByRole('button', { name: 'Approve change' }).click();
  await expect(
    page.getByRole('status', { name: 'Mutation result' }),
  ).toHaveText('applied');
  await expect(page.getByText('Renamed by AI').first()).toBeVisible();
});
