import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Grouping, aggregation and pivot state', async ({ page }) => {
  await page.goto('/components/grid/GRID-A21-F04/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await page
    .getByRole('button', { name: 'Restore with median aggregation' })
    .click();
  await expect(page.getByRole('status', { name: 'Restore result' })).toHaveText(
    'UNKNOWN_AGGREGATION',
  );
  await page.getByRole('button', { name: 'Register median' }).click();
  await page
    .getByRole('button', { name: 'Restore with median aggregation' })
    .click();
  await expect(page.getByRole('status', { name: 'Restore result' })).toHaveText(
    'No issues',
  );
  await expect(
    page.getByRole('tabpanel', { name: 'Demo' }).getByText('"median"').first(),
  ).toBeVisible();
});
