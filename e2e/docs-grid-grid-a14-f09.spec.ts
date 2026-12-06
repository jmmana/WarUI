import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('selects a department with the keyboard and stores its id', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A14-F09/');
  const dept = page.getByRole('combobox', { name: 'Department' });
  await expect(dept).toHaveValue('Engineering');
  await dept.focus();
  await dept.press('ArrowDown');
  await expect(dept).toHaveAttribute('aria-expanded', 'true');
  await dept.press('ArrowDown');
  await dept.press('Enter');
  await expect(dept).toHaveValue('Sales');
  await expect(dept).toHaveAttribute('aria-expanded', 'false');
  await expect(page.getByRole('status', { name: 'Last change' })).toContainText(
    'Ana, Department: 1 → 2',
  );
  await expect(page.getByRole('grid', { name: 'Employees' })).toContainText(
    'Sales',
  );
});

test('combo commits free text and strict select rejects it', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A14-F09/');
  const title = page.getByRole('combobox', { name: 'Title' });
  await title.fill('Wizard');
  await title.press('Enter');
  await expect(page.getByRole('status', { name: 'Last change' })).toContainText(
    'Title: Developer → Wizard',
  );
  await page.getByLabel('Title is a strict select').check();
  await title.fill('Sorcerer');
  await title.press('Enter');
  await expect(page.getByRole('status', { name: 'Announcement' })).toHaveText(
    'Title: no matching option',
  );
});

test('changing the department invalidates the dependent title', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A14-F09/');
  const dept = page.getByRole('combobox', { name: 'Department' });
  await dept.focus();
  await dept.press('ArrowDown');
  await dept.press('ArrowDown');
  await dept.press('Enter');
  await expect(page.getByRole('status', { name: 'Invalidated' })).toHaveText(
    'Invalidated: Title',
  );
  await expect(page.getByRole('combobox', { name: 'Title' })).toHaveAttribute(
    'aria-invalid',
    'true',
  );
});
