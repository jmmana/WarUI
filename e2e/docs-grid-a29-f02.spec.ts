import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('renders literal text in headers, accessible tooltips, groups, and overlays', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A29-F02/');
  await page.getByLabel('Example text').selectOption('1');
  const grid = page.getByRole('grid', { name: 'Safe grid surfaces' });
  const header = grid.getByRole('columnheader', {
    name: /<img src="invalid">/,
  });
  await expect(header).toContainText('<img src="invalid">');
  await page.getByLabel('Text surface').selectOption('Header tooltip');
  const comment = grid.getByRole('columnheader', { name: /Comment/ });
  await comment.focus();
  await expect(comment).toHaveAccessibleDescription('<img src="invalid">');
  await expect(page.getByRole('tooltip')).toHaveText('<img src="invalid">');
  await page.getByLabel('Text surface').selectOption('Cell tooltip');
  const cell = grid.getByRole('gridcell', { name: 'Feedback' });
  await cell.focus();
  await expect(cell).toHaveAccessibleDescription('<img src="invalid">');
  await page.getByLabel('Text surface').selectOption('Group row');
  await expect(
    grid.getByRole('gridcell', { name: '<img src="invalid">' }),
  ).toBeVisible();
  await expect(page.getByRole('status', { name: 'Group rows' })).toHaveText(
    '<img src="invalid">',
  );
  await page.getByLabel('Text surface').selectOption('No rows overlay');
  await expect(
    page.getByRole('status').filter({ hasText: '<img src="invalid">' }),
  ).toBeVisible();
  await expect(
    page.locator('[role="grid"] img, [role="status"] img'),
  ).toHaveCount(0);
});
