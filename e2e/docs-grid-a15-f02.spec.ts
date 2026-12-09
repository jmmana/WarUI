import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('flags seeded invalid cells on load', async ({ page }) => {
  await page.goto('/components/grid/GRID-A15-F02/');
  await expect(
    page.getByRole('status', { name: 'Validation status' }),
  ).toHaveText('3 invalid cells');
  await expect(
    page
      .getByRole('grid', { name: 'Employees' })
      .locator('[role=row][data-row="2"] [role=gridcell]')
      .nth(1),
  ).toHaveAttribute('aria-invalid', 'true');
  await expect(
    page.getByText('Email must be a valid email address'),
  ).toBeVisible();
  await expect(page.getByText('Name is required')).toBeVisible();
});

test('localizes messages and interpolates a custom template', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A15-F02/');
  await page.getByLabel('Locale').selectOption('de');
  await expect(
    page.getByText('Email muss eine gültige E-Mail-Adresse sein'),
  ).toBeVisible();
  const template = page.getByLabel('Custom message for Age minimum');
  await template.fill('{field} must be at least {min}!');
  await template.press('Tab');
  await expect(page.getByText('Age must be at least 18!')).toBeVisible();
});
