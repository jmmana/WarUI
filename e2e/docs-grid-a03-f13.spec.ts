import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('splits the full name and parses a formatted salary', async ({ page }) => {
  await page.goto('/components/grid/GRID-A03-F13/');
  const full = page.getByRole('textbox', { name: 'Full name of row 1' });
  await full.fill('Grace Hopper');
  await full.press('Enter');
  await expect(
    page.getByRole('cell', { name: 'Grace', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('cell', { name: 'Hopper', exact: true }),
  ).toBeVisible();
  const salary = page.getByRole('textbox', { name: 'Salary of row 1' });
  await salary.fill('1,200');
  await salary.press('Enter');
  await expect(salary).toHaveValue('1200');
  await expect(
    page.getByRole('log', { name: 'Cell value changes' }),
  ).toContainText('row 1 salary: 1000 -> 1200');
});

test('reverts and announces a rejected edit without an event', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A03-F13/');
  await page.getByLabel('Setter rejects the change').check();
  const full = page.getByRole('textbox', { name: 'Full name of row 1' });
  await full.fill('Grace Hopper');
  await full.press('Enter');
  await expect(full).toHaveValue('Ada Lovelace');
  await expect(page.getByRole('status', { name: 'Edit result' })).toContainText(
    'rejected',
  );
  await expect(
    page.getByRole('log', { name: 'Cell value changes' }).getByRole('listitem'),
  ).toHaveCount(0);
});
