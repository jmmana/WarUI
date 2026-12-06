import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('saves and loads a view, migrates legacy state and rejects invalid JSON', async ({
  page,
  browserName,
}) => {
  await page.goto('/components/grid/GRID-A01-F24/');
  const status = page.getByRole('status', { name: 'State status' });
  const view = page.locator('pre[aria-label="Current state JSON"]');
  await page.getByRole('button', { name: 'Load slot 1' }).click();
  await expect(status).toHaveText('Slot 1 is empty');
  await page.getByRole('button', { name: 'Sort by age' }).click();
  await page.getByRole('button', { name: 'Select rows 1-3' }).click();
  await expect(view).toContainText('"columnId": "age"');
  await page.getByRole('button', { name: 'Save to slot 1' }).click();
  await page.getByRole('button', { name: 'Load legacy v1 sample' }).click();
  await expect(status).toContainText('Migrated saved state from version 1');
  await expect(status).toContainText('Dropped unknown column "gone"');
  await expect(view).toContainText('"columnId": "company"');
  await page.getByRole('button', { name: 'Load slot 1' }).click();
  await expect(view).toContainText('"columnId": "age"');
  await expect(status).toContainText('3 selected');
  await page.getByRole('button', { name: 'Load invalid JSON' }).click();
  await expect(status).toContainText('Invalid JSON');
  await expect(view).toContainText('"columnId": "age"');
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
