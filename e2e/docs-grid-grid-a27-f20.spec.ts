import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('MCP per-client consent and scope negotiation', async ({ page }) => {
  await page.goto('/components/grid/GRID-A27-F20/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await expect(
    page.getByRole('status', { name: 'Tools visible to client' }),
  ).toHaveText('0');
  await page
    .getByRole('button', { name: 'Client calls before consent' })
    .click();
  await expect(
    page.getByRole('status', { name: 'Client call result' }),
  ).toHaveText('PERMISSION');
  await page
    .getByRole('button', { name: 'Client requests view:write and data:write' })
    .click();
  await expect(
    page.getByRole('status', { name: 'Tools visible to client' }),
  ).not.toHaveText('0');
  await page.getByRole('button', { name: 'Client calls clearSort' }).click();
  await expect(
    page.getByRole('status', { name: 'Client call result' }),
  ).toHaveText('ran');
  await page.getByRole('button', { name: 'Revoke client' }).click();
  await expect(
    page.getByRole('status', { name: 'Tools visible to client' }),
  ).toHaveText('0');
});
