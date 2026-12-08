import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('summarises samples and recomputes when the method changes', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A28-F03/');
  const summary = page.getByRole('status', { name: 'Sample summary' });
  await expect(summary).toContainText('No run yet');
  await page.getByRole('button', { name: 'Run sort benchmark' }).click();
  await expect(summary).toContainText('p50:');
  await expect(summary).toContainText('p95:');
  await expect(summary).toContainText('(n=20)');
  await expect(summary).toContainText('Method nearest-rank');
  await page.getByLabel('Percentile method').selectOption('linear');
  await expect(summary).toContainText('Method linear');
  await expect(summary).toContainText('(n=20)');
});
