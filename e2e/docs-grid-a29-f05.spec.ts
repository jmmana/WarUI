import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('resizes under strict CSP and detects an unauthorized inline style', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A29-F05/');
  await expect(page.getByRole('grid', { name: 'People' })).toBeVisible();
  const frame = page.frameLocator('iframe[title="Grid under strict CSP"]');
  const header = frame.getByRole('columnheader', { name: 'Name' });
  await expect(header).toHaveCSS('inline-size', '160px');
  await expect(header).not.toHaveAttribute('style');
  await page.getByLabel('First column width').fill('210');
  await expect(header).toHaveCSS('inline-size', '210px');
  await expect(page.getByText('0 CSP violations')).toBeVisible();
  await page.getByLabel('Apply legacy inline styles').check();
  await expect(page.getByText(/1 CSP violations/u)).toBeVisible();
});
