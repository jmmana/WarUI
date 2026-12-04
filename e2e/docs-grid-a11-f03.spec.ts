import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('selects a range with shift-click and recomputes it', async ({ page }) => {
  await page.goto('/components/grid/GRID-A11-F03/');
  const status = page.getByRole('status', { name: 'Selection' });
  await expect(status).toHaveText('0 rows selected');
  await page.getByRole('row', { name: /INV-0010/ }).click();
  await expect(status).toHaveText('1 rows selected');
  await page
    .getByRole('row', { name: /INV-0014/ })
    .click({ modifiers: ['Shift'] });
  await expect(status).toHaveText('5 rows selected');
  await page
    .getByRole('row', { name: /INV-0012/ })
    .click({ modifiers: ['Shift'] });
  await expect(status).toHaveText('3 rows selected');
  await expect(page.getByRole('row', { name: /INV-0011/ })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await expect(page.getByRole('row', { name: /INV-0014/ })).toHaveAttribute(
    'aria-selected',
    'false',
  );
});
