import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('menu button opens by keyboard, runs an export and disables Selected', async ({
  page,
  browserName,
}) => {
  await page.goto('/components/grid/GRID-A20-F26/');
  const button = page.getByRole('button', { name: 'Export', exact: true });
  await expect(button).toHaveAttribute('aria-haspopup', 'menu');
  await button.focus();
  await button.press('ArrowDown');
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  await expect(
    page.getByRole('menuitem', { name: 'Export as CSV' }),
  ).toBeFocused();
  await expect(
    page.getByRole('menuitemradio', { name: /Selected rows/u }),
  ).toHaveAttribute('aria-disabled', 'true');
  await page.keyboard.press('Escape');
  await expect(button).toBeFocused();
  await button.press('Enter');
  await page.getByRole('menuitem', { name: 'Export as CSV' }).press('Enter');
  await expect(page.getByRole('status', { name: 'Menu result' })).toContainText(
    /Exported \d+ rows as csv/u,
  );
  await page.getByLabel('Show print').uncheck();
  await button.press('Enter');
  await expect(page.getByRole('menuitem', { name: 'Print' })).toHaveCount(0);
  await page.keyboard.press('Escape');
  if (browserName === 'firefox') return;
  expect(
    (await new AxeBuilder({ page }).setLegacyMode().analyze()).violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious',
    ),
  ).toEqual([]);
});
