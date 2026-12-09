import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Least-privilege permission scopes', async ({ page }) => {
  await page.goto('/components/grid/GRID-A27-F06/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await page.getByRole('button', { name: 'AI sorts by age' }).click();
  await expect(
    page.getByRole('status', { name: 'AI command result' }),
  ).toHaveText('PERMISSION');
  await expect(
    page.getByRole('log', { name: 'Permission denied log' }),
  ).toContainText('sort');
  await page.getByLabel('Grant view:write').check();
  await page.getByRole('button', { name: 'AI sorts by age' }).click();
  await expect(
    page.getByRole('status', { name: 'AI command result' }),
  ).toHaveText('ran');
  await expect(
    page.getByRole('columnheader', { name: /Age/ }).first(),
  ).toHaveAttribute('aria-sort', 'ascending');
});
