import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Provider-agnostic adapter interface', async ({ page }) => {
  await page.goto('/components/grid/GRID-A27-F12/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await page.getByRole('button', { name: 'Translate prompt' }).click();
  await expect(
    page.getByRole('status', { name: 'Translation status' }),
  ).toHaveText('1 accepted, 1 rejected');
  await page.getByLabel('Provider latency').selectOption('200');
  await page.getByRole('button', { name: 'Translate twice quickly' }).click();
  await expect(
    page.getByRole('status', { name: 'Translation status' }),
  ).toHaveText('first ABORTED, second ok');
});
