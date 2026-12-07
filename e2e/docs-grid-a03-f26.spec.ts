import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('streams updates, reports measured metrics and stays scrollable', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A03-F26/');
  await page.getByLabel('Row count').fill('5000');
  await page.getByLabel('Row count').press('Tab');
  const panel = page.getByRole('group', { name: 'Metrics' });
  await expect(panel).toContainText(/batches [1-9]/, { timeout: 15_000 });
  await expect(panel).toHaveAttribute('aria-live', 'off');
  const region = page.getByRole('grid', { name: 'Streaming rows' });
  await region.evaluate((el) => {
    const row = el.querySelector<HTMLElement>('[data-row]');
    el.scrollTop = (row?.offsetHeight ?? 34) * 200;
  });
  await expect(page.locator('[data-index="200"]')).toBeVisible();
});

test('has no axe violations', async ({ page, browserName }) => {
  test.skip(browserName === 'firefox', 'axe is covered in other browsers');
  await page.goto('/components/grid/GRID-A03-F26/');
  const results = await new AxeBuilder({ page }).include('#preview').analyze();
  expect(results.violations).toEqual([]);
});
