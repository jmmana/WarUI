import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('shows the mapped error with Retry, retries, and recovers', async ({
  page,
  browserName,
}) => {
  await page.goto('/components/grid/GRID-A03-F06/');
  const alert = page.getByRole('alert');
  await expect(alert).toHaveText('The report could not be loaded.');
  await expect(alert).not.toContainText('stack');
  await expect(page.getByRole('button', { name: 'Retry' })).toBeFocused();
  if (browserName !== 'firefox') {
    const results = await new AxeBuilder({ page })
      .include('#preview')
      .analyze();
    expect(results.violations).toEqual([]);
  }
  await page.getByLabel('Failure rate (%)').evaluate((el: HTMLInputElement) => {
    el.value = '0';
  });
  await page.getByRole('button', { name: 'Retry' }).click();
  await expect(page.getByRole('status', { name: 'Load status' })).toHaveText(
    'Loaded 3 rows',
  );
  await expect(page.getByRole('table', { name: 'Reports' })).toBeVisible();
});
