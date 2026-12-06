import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('ArrowDown advances only the grid whose container received it', async ({
  page,
  browserName,
}) => {
  await page.goto('/components/grid/GRID-A01-F28/');
  const status = page.getByRole('status', { name: 'Input routing status' });
  await expect(status).toContainText('This grid focus: 0; sibling focus: 0');
  await page.getByRole('button', { name: 'Dispatch ArrowDown' }).click();
  await expect(status).toContainText('This grid focus: 1; sibling focus: 0');
  await page.getByLabel('Dispatch on').selectOption('sibling');
  await page.getByRole('button', { name: 'Dispatch ArrowDown' }).click();
  await expect(status).toContainText('This grid focus: 0; sibling focus: 1');
  await page.getByLabel('Mounted').uncheck();
  await page.getByLabel('Dispatch on').selectOption('this');
  await page.getByRole('button', { name: 'Dispatch ArrowDown' }).click();
  await expect(status).toContainText('This grid focus: 0;');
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
