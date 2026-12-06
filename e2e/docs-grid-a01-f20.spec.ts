import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('a faulty plugin is quarantined and can be re-enabled', async ({
  page,
  browserName,
}) => {
  await page.goto('/components/grid/GRID-A01-F20/');
  const log = page.getByRole('log', { name: 'Error log' });
  await page.getByLabel('Enable faulty plugin').check();
  await page.getByRole('button', { name: 'Sort', exact: true }).click();
  await expect(log).toContainText('faulty.setup: plugin failed');
  await expect(page.getByText('quarantined: faulty')).toBeVisible();
  await page.getByRole('button', { name: 'Re-enable plugin' }).click();
  await expect(page.getByText('quarantined: none')).toBeVisible();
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
