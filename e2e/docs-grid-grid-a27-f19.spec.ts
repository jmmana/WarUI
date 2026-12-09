import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Optional MCP adapter', async ({ page }) => {
  await page.goto('/components/grid/GRID-A27-F19/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await expect(
    page.getByRole('status', { name: 'MCP tools' }),
  ).not.toContainText('updateCells');
  await page.getByRole('button', { name: 'Call updateCells tool' }).click();
  await expect(
    page.getByRole('status', { name: 'MCP call result' }),
  ).toHaveText('PERMISSION');
  await page.getByLabel('Grant data:write').check();
  await expect(page.getByRole('status', { name: 'MCP tools' })).toContainText(
    'updateCells',
  );
  await page.getByRole('button', { name: 'Call sort tool' }).click();
  await expect(
    page.getByRole('status', { name: 'MCP call result' }),
  ).toHaveText('ran');
  await page.getByRole('button', { name: 'Read columns resource' }).click();
  await expect(
    page.getByRole('status', { name: 'MCP resource' }),
  ).not.toContainText('balance');
});
