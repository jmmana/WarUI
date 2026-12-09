import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Command catalogue and schema introspection', async ({ page }) => {
  await page.goto('/components/grid/GRID-A27-F04/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await expect(page.getByRole('status', { name: 'Catalogue size' })).toHaveText(
    '0',
  );
  await page.getByLabel('Grant view:write').check();
  const size = page.getByRole('status', { name: 'Catalogue size' });
  await expect(size).not.toHaveText('0');
  const viewOnly = Number(await size.textContent());
  expect(viewOnly).toBeGreaterThanOrEqual(4);
  await page.getByLabel('Grant data:write').check();
  await expect(size).toHaveText(String(viewOnly + 1));
  await page.getByLabel('Format').selectOption('mcp');
  await expect(page.getByText('inputSchema').first()).toBeVisible();
});
