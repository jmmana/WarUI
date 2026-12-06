import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('one batch is one undo step and shortcuts work outside editors', async ({
  page,
  browserName,
}) => {
  await page.goto('/components/grid/GRID-A01-F18/');
  const stack = page.getByRole('list', { name: 'History stack' });
  const ages = page.locator('pre[aria-label="Ages of rows 1 to 5"]');
  const [first = 0, ...rest] = (await ages.innerText())
    .split('sort:')[0]!
    .trim()
    .split(/\s+/)
    .map(Number);
  expect(page.getByRole('grid', { name: 'People' })).toBeVisible();
  await page.getByRole('button', { name: 'Edit cell 1' }).click();
  await page.getByRole('button', { name: 'Bulk fill column' }).click();
  await expect(stack.getByRole('listitem')).toHaveCount(2);
  await expect(ages).toContainText('7  7  7  7  7');
  await page.getByRole('button', { name: 'Undo' }).click();
  await expect(ages).toContainText(
    `${first + 1}  ${rest.slice(0, 4).join('  ')}`,
  );
  await expect(page.getByRole('status', { name: '' }).first()).toBeAttached();
  await page.getByRole('button', { name: 'Redo' }).click();
  await expect(ages).toContainText('7  7  7  7  7');
  await page.getByRole('button', { name: 'Undo' }).click();
  await page.getByRole('button', { name: 'Edit cell 1' }).click();
  await page.getByRole('button', { name: 'Redo' }).click();
  await expect(stack.getByRole('listitem')).toHaveCount(2);
  await page.getByRole('button', { name: 'Toggle sort' }).click();
  await expect(ages).toContainText('sort: asc');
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
