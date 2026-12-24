import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('DATA-A14-F09 a ::part rule styles only the targeted parts of the list', async ({ page }) => {
  await page.goto('/components/data-view/DATA-A14-F09/');
  const view = page.locator('war-data-view');
  const header = view.locator('[part="header-cell"]').first();
  await expect(header).toBeVisible();
  const cell = view.locator('[part="cell"]').first();
  const before = await cell.evaluate((node) => getComputedStyle(node).color);
  await page
    .getByRole('textbox', { name: /CSS for this list/ })
    .fill('::part(header-cell) { color: rgb(1, 2, 3) } body { color: rgb(9, 9, 9) }');
  await expect(header).toHaveCSS('color', 'rgb(1, 2, 3)');
  await expect(cell).toHaveCSS('color', before);
  await expect(page.locator('body')).not.toHaveCSS('color', 'rgb(9, 9, 9)');
  await page.getByRole('button', { name: 'row', exact: true }).focus();
  await expect(view.locator('[part="row"]').first()).toHaveCSS('outline-style', 'solid');
  await expect(header).toHaveCSS('outline-style', 'none');
});

test('DATA-A14-F09 the states show their parts', async ({ page }) => {
  await page.goto('/components/data-view/DATA-A14-F09/');
  const view = page.locator('war-data-view');
  await page.getByLabel('State').selectOption('empty');
  await expect(view.locator('[part="empty"]')).toBeVisible();
  await page.getByLabel('State').selectOption('loading');
  await expect(view.locator('[part="skeletons"]')).toBeAttached();
});
