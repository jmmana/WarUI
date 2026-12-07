import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('rejects catastrophic patterns with an associated message', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A29-F12/');
  await page.getByLabel('Mode').selectOption('regex');
  const input = page.getByLabel('Filter');
  await expect(page.getByRole('status', { name: 'Match count' })).toContainText(
    'rows',
  );
  await input.click();
  await input.press('End');
  await input.pressSequentially('x');
  await expect(page.getByRole('status', { name: 'Match count' })).toContainText(
    'of 100000 rows',
  );
  await page
    .getByLabel('Pattern preset')
    .selectOption({ label: 'Nested quantifier: (a+)+$' });
  await expect(input).toHaveAttribute('aria-invalid', 'true');
  await expect(input).toHaveAttribute(
    'aria-describedby',
    'war-grid-filter-error',
  );
  await expect(page.getByRole('alert')).toContainText('can freeze the grid');
});

test('contains mode treats the same text literally', async ({ page }) => {
  await page.goto('/components/grid/GRID-A29-F12/');
  await page
    .getByLabel('Pattern preset')
    .selectOption({ label: 'Literal text: (a+)' });
  await expect(page.getByRole('status', { name: 'Match count' })).toContainText(
    '0 of 100000 rows',
  );
  await expect(page.getByLabel('Filter')).not.toHaveAttribute(
    'aria-invalid',
    'true',
  );
});
