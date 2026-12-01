import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('shows the query AST updating with grid interactions', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A05-F01/');
  const panel = page.getByRole('region', { name: 'Query AST' });
  await expect(panel).toContainText('"sort":[]');
  await expect(panel).toContainText('"limit":25');
  await page.getByRole('button', { name: 'Sort by price' }).click();
  await expect(panel).toContainText('"columnId":"price"');
  await page.getByRole('button', { name: 'Next page' }).click();
  await expect(panel).toContainText('"offset":25');
  await page.getByLabel('Filter name').fill('Product 1');
  await expect(panel).toContainText('"text":"Product 1"');
  await page.getByLabel('JSON format').selectOption('pretty');
  await expect(panel).toContainText('"filter": {');
  await page.getByRole('button', { name: 'Reset query' }).click();
  await expect(panel).toContainText('"filter": null');
  await expect(panel).toContainText('"sort": []');
});
