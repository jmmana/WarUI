import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Local opt-in audit log', async ({ page }) => {
  await page.goto('/components/grid/GRID-A27-F18/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await page
    .getByRole('button', { name: 'Run: translate, preview, apply' })
    .click();
  await expect(page.getByRole('status', { name: 'Audit entries' })).toHaveText(
    '0',
  );
  await page.getByLabel('Enable audit log').check();
  await page.getByLabel('Redact prompts').check();
  await page
    .getByRole('button', { name: 'Run: translate, preview, apply' })
    .click();
  await page.getByRole('button', { name: 'Export audit log' }).click();
  await expect(
    page.getByRole('status', { name: 'Export validates' }),
  ).toHaveText('yes');
  await expect(page.getByText('"stage": "execute"')).toBeVisible();
  await expect(page.getByText('secret-token')).toHaveCount(0);
});
