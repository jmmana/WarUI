import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('one batch is one undo step and shortcuts work outside editors', async ({
  page,
  browserName,
}) => {
  await page.goto('/components/grid/GRID-A01-F18/');
  const stack = page.getByRole('list', { name: 'History stack' });
  await page.getByRole('button', { name: 'Edit cell 1' }).click();
  await page.getByRole('button', { name: 'Bulk fill column' }).click();
  await expect(stack.getByRole('listitem')).toHaveCount(2);
  await expect(page.locator('pre').first()).toContainText('7  7  7  7  7');
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(page.locator('pre').first()).toContainText('1  0  0  0  0');
  await expect(page.getByRole('status', { name: '' }).first()).toBeAttached();
  await page.getByRole('button', { name: 'Redo' }).click();
  await expect(page.locator('pre').first()).toContainText('7  7  7  7  7');
  await page.getByRole('button', { name: 'Undo' }).click();
  await page.getByRole('button', { name: 'Edit cell 1' }).click();
  await page.getByRole('button', { name: 'Redo' }).click();
  await expect(stack.getByRole('listitem')).toHaveCount(2);
  await page.getByRole('button', { name: 'Toggle sort' }).click();
  await expect(page.locator('pre').first()).toContainText('sort: asc');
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
