import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Natural language to query AST', async ({ page }) => {
  await page.goto('/components/grid/GRID-A27-F14/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await page.getByRole('button', { name: 'Translate', exact: true }).click();
  await expect(
    page.getByRole('status', { name: 'Translation status' }),
  ).toHaveText('ok');
  await expect(page.getByText('"operator": "gt"')).toBeVisible();
  await page.getByRole('button', { name: 'Try an excluded column' }).click();
  await expect(
    page.getByRole('status', { name: 'Translation status' }),
  ).toHaveText('EXCLUDED_COLUMN');
  await page
    .getByRole('button', { name: 'Registered in the last 7 days' })
    .click();
  await expect(page.getByText('2026-02-03')).toBeVisible();
});
