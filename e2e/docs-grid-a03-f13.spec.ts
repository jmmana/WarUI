import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('splits the name, parses salary and reverts on rejection', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A03-F13/');
  await page.getByLabel('Full name p1').fill('Grace Brewster Hopper');
  await page.getByLabel('Full name p1').press('Enter');
  await expect(page.getByLabel('First name p1')).toHaveText('Grace');
  await expect(page.getByLabel('Last name p1')).toHaveText('Brewster Hopper');
  await page.getByLabel('Salary p2').fill('1,200');
  await page.getByLabel('Salary p2').press('Enter');
  await expect(page.getByLabel('Salary p2')).toHaveValue('1200');
  await expect(page.getByRole('status', { name: 'Change log' })).toContainText(
    'p2.salary: 1100 -> 1200',
  );
  await page.getByLabel('Setter rejects changes').check();
  await page.getByLabel('Full name p2').fill('No Change');
  await page.getByLabel('Full name p2').press('Enter');
  await expect(page.getByRole('status', { name: 'Rejected edit' })).toHaveText(
    'Change to fullName was rejected',
  );
  await expect(page.getByLabel('Full name p2')).toHaveValue('Alan Turing');
  await expect(page.getByLabel('Full name p2')).toBeFocused();
});
