import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('select-all stores an exclusion list and a filter ends it', async ({
  page,
  browserName,
}) => {
  await page.goto('/components/grid/GRID-A01-F16/');
  const state = page.getByRole('status', { name: 'Selection state' });
  await page.getByRole('button', { name: 'Select all matching' }).click();
  await expect(state).toContainText('"inclusive":false');
  await expect(state).toContainText('count: 100000');
  await page.getByRole('row', { name: 'Row 3', exact: true }).click();
  await expect(state).toContainText('"except":["3"]');
  await expect(state).toContainText('count: 99999');
  await expect(
    page.getByRole('row', { name: 'Row 3', exact: true }),
  ).toHaveAttribute('aria-selected', 'false');
  await page.getByLabel('Filter ids').pressSequentially('1');
  await expect(state).toContainText('"inclusive":true');
  await expect(page.getByRole('grid', { name: 'Rows' })).toHaveAttribute(
    'aria-multiselectable',
    'true',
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
