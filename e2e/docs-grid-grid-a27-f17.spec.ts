import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Verifiable no-telemetry guarantee', async ({ page }) => {
  await page.goto('/components/grid/GRID-A27-F17/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await page.getByRole('button', { name: 'Call a WarGrid domain' }).click();
  await page.getByRole('button', { name: 'Call an unlisted host' }).click();
  await expect(
    page.getByRole('status', { name: 'Requests actually sent' }),
  ).toHaveText('0');
  await page.getByRole('button', { name: 'Call the allowed endpoint' }).click();
  await expect(
    page.getByRole('status', { name: 'Requests actually sent' }),
  ).toHaveText('1');
  const log = page.getByRole('log', { name: 'Network log' });
  await expect(log).toContainText(
    'blocked https://telemetry.warlockcode.com/collect',
  );
  await expect(log).toContainText('sent https://llm.example.test/v1 14B');
});
