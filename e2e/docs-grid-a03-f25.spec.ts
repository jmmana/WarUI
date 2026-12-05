import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

for (const kind of ['replacement', 'transaction', 'delta', 'refresh']) {
  test(`preserves state after a ${kind} update`, async ({ page }) => {
    await page.goto('/components/grid/GRID-A03-F25/');
    await page.getByLabel('Update type').selectOption(kind);
    await page.getByRole('button', { name: 'Apply an update' }).click();
    const panel = page.getByRole('status', { name: 'Diagnostic panel' });
    await expect(panel).toContainText(`Update: ${kind}`);
    await expect(panel).toContainText('selection kept 2');
    await expect(panel).toContainText('focus kept r3');
  });
}

test('an active edit is flagged, not overwritten, and announced', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A03-F25/');
  await page.getByRole('button', { name: 'Apply an update' }).click();
  await expect(
    page.getByRole('status', { name: 'Diagnostic panel' }),
  ).toContainText('edit conflict');
  await expect(
    page.getByRole('status', { name: 'Conflict announcement' }),
  ).toHaveText('Row r4 was updated while you were editing v');
});

test('has no axe violations', async ({ page, browserName }) => {
  test.skip(browserName === 'firefox', 'axe is covered in other browsers');
  await page.goto('/components/grid/GRID-A03-F25/');
  const results = await new AxeBuilder({ page }).include('#preview').analyze();
  expect(results.violations).toEqual([]);
});
