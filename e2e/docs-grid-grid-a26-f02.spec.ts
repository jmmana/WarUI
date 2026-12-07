import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Typed event subscription (on, off, once)', async ({ page }) => {
  await page.goto('/components/grid/GRID-A26-F02/');
  await expect(page.getByRole('grid', { name: 'First grid' })).toHaveAttribute('aria-rowcount', /\d+/);
  await page.getByRole('button', { name: 'Subscribe once' }).click();
  await page.getByRole('columnheader', { name: /Name/ }).first().click();
  await page.getByRole('columnheader', { name: /Age/ }).first().click();
  const log = page.getByRole('log', { name: 'Event log' });
  await expect(log).toContainText('sortChanged orders ts');
  await expect(log.getByText('once fired')).toHaveCount(1);
  await page.getByRole('button', { name: 'Unsubscribe' }).click();
  await expect(log).toContainText('unsubscribed');
});
