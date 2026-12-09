import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Context inspector', async ({ page }) => {
  await page.goto('/components/grid/GRID-A27-F08/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await page.getByRole('button', { name: 'Send prompt' }).click();
  await expect(page.getByRole('status', { name: 'Provider calls' })).toHaveText(
    '0',
  );
  await expect(
    page.getByRole('status', { name: 'Payload size' }),
  ).toContainText('bytes');
  await page.getByLabel('Approve sending').check();
  await page.getByRole('button', { name: 'Send prompt' }).click();
  await expect(page.getByRole('status', { name: 'Provider calls' })).toHaveText(
    '1',
  );
  await expect(
    page.getByRole('status', { name: 'Inspector matches provider' }),
  ).toHaveText('identical');
});
