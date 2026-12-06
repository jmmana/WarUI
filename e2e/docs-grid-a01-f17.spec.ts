import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('invalid age is flagged with aria-invalid and a described error', async ({
  page,
  browserName,
}) => {
  await page.goto('/components/grid/GRID-A01-F17/');
  const qty = page.getByRole('textbox', { name: 'Age', exact: true });
  await qty.fill('-4');
  await qty.press('Tab');
  await expect(qty).toHaveAttribute('aria-invalid', 'true');
  await expect(page.getByText('Age must be >= 0')).toBeVisible();
  await expect(
    page.getByRole('status', { name: 'Validation status' }),
  ).toContainText('1 error');
  await qty.fill('7');
  await qty.press('Tab');
  await expect(qty).not.toHaveAttribute('aria-invalid', 'true');
  await page.getByRole('button', { name: 'Validate all' }).click();
  await expect(page.getByRole('grid', { name: 'People' })).toBeVisible();
  await expect(
    page.getByRole('status', { name: 'Validation status' }),
  ).not.toBeEmpty();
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
