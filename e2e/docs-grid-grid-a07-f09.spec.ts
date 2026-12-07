import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('renders safe links and blocks malicious URLs', async ({ page }) => {
  await page.goto('/components/grid/GRID-A07-F09/');
  const grid = page.getByRole('grid', { name: 'Companies' });
  await expect(
    grid.getByRole('link', { name: 'Acme Corp', exact: true }),
  ).toHaveAttribute('href', 'https://acme.example/');
  await expect(grid.getByRole('link', { name: 'Initech' })).toHaveAttribute(
    'href',
    '/crm/companies/3',
  );
  await expect(grid.getByRole('link', { name: /Malicious/ })).toHaveCount(0);
  await expect(
    grid.getByRole('gridcell', { name: /Malicious Inc \(blocked link\)/ }),
  ).toBeVisible();
  await expect(grid.locator('a[href^="javascript"]')).toHaveCount(0);
  await page.getByLabel('Show blocked-URL indicator').uncheck();
  await expect(
    grid.getByRole('gridcell', { name: /blocked link/ }),
  ).toHaveCount(0);
});

test('adds rel and hidden text for new-tab links', async ({ page }) => {
  await page.goto('/components/grid/GRID-A07-F09/');
  await page.getByLabel('Target').selectOption('_blank');
  const link = page.getByRole('link', { name: /Acme Corp/ });
  await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  await expect(link).toHaveAccessibleName('Acme Corp (opens in new tab)');
});

test('intercepts clicks in router mode and honours the protocol list', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A07-F09/');
  await page.getByLabel('Use router adapter').check();
  const grid = page.getByRole('grid', { name: 'Companies' });
  await grid.getByRole('link', { name: 'Globex' }).click();
  await expect(page.getByRole('status', { name: 'Link click' })).toHaveText(
    'Router navigated to https://globex.example/about',
  );
  await expect(page).toHaveURL(/GRID-A07-F09/);
  await page.getByLabel('Allowed protocols').fill('https');
  await expect(grid.getByRole('link', { name: 'Umbrella' })).toHaveCount(0);
  await expect(grid.getByRole('link', { name: 'Globex' })).toBeVisible();
});
