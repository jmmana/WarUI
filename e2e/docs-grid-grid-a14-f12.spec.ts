import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('parses a UK date typed in the input and stores an ISO string', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A14-F12/');
  await page.getByLabel('Locale').selectOption('en-GB');
  const input = page.getByLabel('Date input', { exact: true });
  await input.fill('15/03/2025');
  await input.press('Enter');
  await expect(
    page.getByRole('status', { name: 'Stored value' }),
  ).toContainText('2025-03-15');
});

test('opens the calendar with Alt+ArrowDown and navigates by keyboard', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A14-F12/');
  const input = page.getByLabel('Date input', { exact: true });
  await input.focus();
  await input.press('Alt+ArrowDown');
  const dialog = page.getByRole('dialog', { name: 'Choose date' });
  await expect(dialog).toBeVisible();
  const focused = dialog.locator('[role=gridcell][tabindex="0"]');
  await expect(focused).toBeFocused();
  const before = await focused.getAttribute('aria-label');
  await page.keyboard.press('PageDown');
  await expect(focused).not.toHaveAttribute('aria-label', before ?? '');
  await page.keyboard.press('Enter');
  await expect(dialog).toBeHidden();
});

test('refuses dates before the minimum and stores a Date object', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A14-F12/');
  await page.getByLabel('Locale').selectOption('en-GB');
  await page.getByLabel('Minimum date').fill('2025-03-20');
  const input = page.getByLabel('Date input', { exact: true });
  await input.fill('15/03/2025');
  await input.press('Enter');
  await expect(page.getByRole('alert', { name: 'Date error' })).toContainText(
    'on or after',
  );
  await page.getByLabel('Minimum date').fill('');
  await page.getByLabel('Value type').selectOption('date');
  await input.fill('15/03/2025');
  await input.press('Enter');
  await expect(
    page.getByRole('status', { name: 'Stored value' }),
  ).toContainText('Date 2025-03-15');
});
