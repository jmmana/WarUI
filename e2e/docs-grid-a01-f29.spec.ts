import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('an evicted page reloads with the same values and a failed commit keeps the last version', async ({
  page,
  browserName,
}) => {
  await page.goto('/components/grid/GRID-A01-F29/');
  const status = page.getByRole('status', { name: 'Page status' });
  await expect(status).toContainText('Page 1 loaded', { timeout: 30_000 });
  const grid = page.getByRole('grid', { name: 'Transactions' });
  const firstRow = grid.getByRole('row').nth(1);
  const original = await firstRow.textContent();
  expect(original).toContain('1');

  await page.getByRole('button', { name: 'Last page' }).click();
  await expect(status).toContainText('Page 40 loaded');
  await page.getByRole('button', { name: 'First page' }).click();
  await expect(status).toContainText('Page 1 loaded (from disk)');
  await expect(firstRow).toHaveText(original ?? '');
  await expect(page.getByText(/evictions: [1-9]/)).toBeVisible();

  // Arrow keys move the active cell of the real grid.
  await grid.getByRole('gridcell').first().click();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowRight');
  await expect(grid.locator(':focus')).toHaveAttribute('aria-colindex', '2');
  await expect(grid).toHaveAttribute('aria-rowcount', '501');

  await page
    .getByRole('checkbox', { name: 'Simulate storage failure' })
    .check();
  await page
    .getByRole('button', { name: 'Append 500 rows and commit' })
    .click();
  await expect(status).toContainText(
    'Commit failed: quota exceeded. Version 1 is still committed.',
  );
  await page.getByRole('button', { name: 'Reopen store' }).click();
  await expect(status).toContainText('Reopened version 1 with 20000 rows');
  await expect(firstRow).toHaveText(original ?? '');

  // Firefox on Linux crashes in the axe scan (#1829); Chromium and WebKit still run it.
  if (browserName === 'firefox') return;
  expect(
    (
      await new AxeBuilder({ page }).setLegacyMode().analyze()
    ).violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious',
    ),
  ).toEqual([]);
});
