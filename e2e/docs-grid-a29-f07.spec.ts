import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('renders validated destinations and leaves blocked URLs without hrefs', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A29-F07/');
  const table = page.getByRole('table', { name: 'Website destinations' });
  await expect(
    table.getByRole('link', { name: /example\.org/u }).first(),
  ).toHaveAttribute('href', 'https://example.org/docs');
  await expect(
    table.locator('a[href^="javascript:"], a[href^="data:"]'),
  ).toHaveCount(0);
  await expect(
    page
      .getByRole('list', { name: 'Blocked URL events' })
      .getByText(/JaVaScRiPt.*protocol/u),
  ).toBeVisible();
  await page.getByLabel('Allowed hosts').fill('example.org');
  await expect(
    table.locator('a[href^="https://docs.example.org"]'),
  ).toHaveCount(0);
});
