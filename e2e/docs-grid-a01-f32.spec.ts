import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('editing methods and module appear only when the feature is registered', async ({
  page,
  browserName,
}) => {
  await page.goto('/components/grid/GRID-A01-F32/');
  const modules = page.getByRole('list', { name: 'Bundle modules' });
  await expect(modules).not.toContainText('cell-editing');
  await page.getByRole('button', { name: 'Edit first row quantity' }).click();
  await expect(page.getByRole('status', { name: 'Edit status' })).toContainText(
    'not registered',
  );
  await page.getByLabel('Register editing').check();
  await expect(modules).toContainText('cell-editing');
  await page.getByRole('button', { name: 'Edit first row quantity' }).click();
  await expect(page.getByRole('status', { name: 'Edit status' })).toContainText(
    'Edit committed',
  );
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
