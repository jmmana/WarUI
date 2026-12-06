import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('registering the Markdown adapter adds it to the menu and Format select', async ({ page }) => {
  await page.goto('/components/grid/GRID-A20-F23/');
  const log = page.getByRole('log', { name: 'Export log' });
  const button = page.getByRole('button', { name: 'Export', exact: true });
  await button.click();
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByRole('menuitem', { name: 'Markdown' })).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(button).toHaveAttribute('aria-expanded', 'false');
  await expect(button).toBeFocused();

  await page.getByLabel('Register Markdown adapter').check();
  await expect(page.getByLabel('Format', { exact: true }).locator('option', { hasText: 'Markdown' })).toHaveCount(1);
  await button.click();
  await expect(page.getByRole('menuitem').first()).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('menuitem').nth(1)).toBeFocused();
  await page.getByRole('menuitem', { name: 'Markdown' }).click();
  await expect(log).toContainText('| Region | Product | Amount | Margin |');
  await expect(log).toContainText('| :--- | :--- | ---: | ---: |');
  await expect(button).toBeFocused();

  await page.getByLabel('Register Markdown adapter').uncheck();
  await button.click();
  await expect(page.getByRole('menuitem', { name: 'Markdown' })).toHaveCount(0);
});

test('Format select exports the chosen registry format', async ({ page }) => {
  await page.goto('/components/grid/GRID-A20-F23/');
  const log = page.getByRole('log', { name: 'Export log' });
  await page.getByLabel('Format', { exact: true }).selectOption('json');
  await page.getByRole('button', { name: 'Export selected format' }).click();
  await expect(log).toContainText('application/json');
});
