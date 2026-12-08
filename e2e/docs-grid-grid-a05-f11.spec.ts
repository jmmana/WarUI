import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('blocks over-limit trees on the client and still reports them on the server', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A05-F11/');
  const nodes = page.getByRole('meter', { name: 'Nodes' });
  const status = page.getByRole('status', { name: 'Limit status' });
  await expect(nodes).toHaveAttribute('aria-valuenow', '1');
  const maxNodes = page.getByLabel('Max nodes', { exact: true });
  await maxNodes.fill('5');
  await maxNodes.press('Tab');
  await page.getByRole('button', { name: 'Generate random tree' }).click();
  await expect(status).toContainText('LIMIT_EXCEEDED');
  await expect(status).toContainText('maxNodes');
  await expect(nodes).toHaveAttribute('aria-valuenow', '1');
  await page.getByLabel('Enforce on client').uncheck();
  await page.getByRole('button', { name: 'Generate random tree' }).click();
  await expect(status).toContainText('Server validation: LIMIT_EXCEEDED');
  await expect(nodes).toHaveAttribute('aria-valuetext', '20 of 5');
  await expect(nodes).toHaveAttribute('aria-valuemax', '5');
});
