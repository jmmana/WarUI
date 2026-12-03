import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('pages by offset, validates the limit and pages by cursor with a tiebreaker', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A05-F05/');
  const status = page.getByRole('status', { name: 'Pager status' });
  const ast = page.getByRole('region', { name: 'Page AST' });
  await expect(status).toHaveText('Page loaded, rows 1 to 25');
  await page.getByRole('button', { name: 'Next page' }).click();
  await expect(status).toHaveText('Page loaded, rows 26 to 50');
  const first = page.getByRole('table', { name: 'Audit log' });
  const before = await first.getByRole('cell').first().textContent();
  await page.getByRole('button', { name: 'Insert row now' }).click();
  await expect(status).toHaveText('Page loaded, rows 1 to 25');
  expect(before).not.toBeNull();
  const limit = page.getByLabel('Limit', { exact: true });
  await limit.fill('0');
  await limit.press('Tab');
  await expect(page.getByRole('alert')).toContainText('page.limit');
  await limit.fill('500');
  await limit.press('Tab');
  await expect(page.getByRole('alert')).toContainText('exceeds maxPageSize');
  await limit.fill('25');
  await limit.press('Tab');
  await expect(status).toHaveText('Page loaded, rows 1 to 25');
  await page.getByLabel('Paging mode').selectOption('cursor');
  await expect(status).toHaveText('Page loaded, 25 rows');
  await expect(ast).toContainText('"mode": "cursor"');
  await expect(ast).toContainText('"columnId": "id"');
  await page.getByRole('button', { name: 'Next page' }).click();
  await expect(status).toHaveText('Next 25 rows loaded');
  await expect(ast).toContainText('"after"');
  await page.getByLabel('Tiebreaker field').selectOption('eventId');
  await expect(ast).toContainText('"columnId": "eventId"');
});
