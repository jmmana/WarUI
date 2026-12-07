import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('renders validated destinations and leaves blocked URLs without hrefs', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A29-F07/');
  const grid = page.getByRole('grid', { name: 'Website destinations' });
  await expect(
    grid.getByRole('link', { name: /example\.org/u }).first(),
  ).toHaveAttribute('href', 'https://example.org/docs');
  await expect(
    grid.locator('a[href^="javascript:"], a[href^="data:"]'),
  ).toHaveCount(0);
  await expect(
    page
      .getByRole('log', { name: 'Blocked URL events' })
      .getByText(/JaVaScRiPt.*protocol/u),
  ).toBeVisible();
  await page.getByLabel('Allowed hosts').fill('example.org');
  await expect(
    grid.locator('a[href^="https://docs.example.org"]'),
  ).toHaveCount(0);
});
