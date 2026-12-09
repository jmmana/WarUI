import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });
// Numbers come from docs/progress/numbering.json; the old GRID-A01-F01 id stays in URLs and data attributes.
const url = '/components/grid/GRID-A01-F01/';

test('shows component and feature numbers in header, title, nav and anchor', async ({
  page,
}) => {
  await page.goto(url);
  await expect(page.locator('.numbers .code')).toHaveText('WarGrid-001-0001');
  await expect(page.getByText('Component 001 · Feature 0001')).toBeVisible();
  await expect(page).toHaveTitle(/^WarGrid-001-0001 Headless grid instance/);
  await expect(page.locator('.sidenav a[aria-current=page] .fno')).toHaveText(
    '0001',
  );
  await expect(page.locator('#c001-f0001')).toBeVisible();
  await page.goto(`${url}#c001-f0001`);
  await expect(page.getByRole('heading', { level: 1 })).toBeInViewport();
});

for (const query of [
  '0001',
  'c001',
  'c001-0001',
  'WarGrid-001-0001',
  'GRID-A01-F01',
]) {
  test(`search finds the feature by "${query}"`, async ({ page }) => {
    await page.goto(url);
    await page.getByRole('searchbox').fill(query);
    await expect(
      page.locator('.sidenav li:not([hidden]) a', {
        hasText: 'Headless grid instance',
      }),
    ).toBeVisible();
  });
}

test('no old area or feature codes are visible on v2 pages', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A07-F03/');
  const visible = await page.evaluate(() => document.body.innerText);
  expect(visible).not.toMatch(/\bA\d{2}\b/);
  expect(visible).not.toMatch(/GRID-A\d{2}-F\d{2}/);
  await expect(page.locator('.sidenav details[open] summary')).toContainText(
    'Column definition and templating',
  );
  await expect(
    page.locator('.sidenav details[open] summary .count'),
  ).toContainText('features');
});
