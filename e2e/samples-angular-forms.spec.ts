import { expect, test, type Page } from '@playwright/test';

const ROUTE = '/apps/samples/angular/forms.html';

async function pick(page: Page, label: string, option: string) {
  await page.getByRole('combobox', { name: label }).click();
  await page.getByRole('option', { name: option }).click();
  await page.keyboard.press('Escape');
}

const state = (page: Page, name: string) => page.getByRole('status', { name });

/** A cold dev server takes a while to build the first page. */
async function open(page: Page) {
  test.setTimeout(90_000);
  await page.goto(ROUTE);
  await expect(state(page, 'Reactive state')).toBeVisible({ timeout: 60_000 });
}

test('reactive form: errors, blur updates, disable, patch and reset', async ({ page }) => {
  await open(page);
  await expect(state(page, 'Reactive state')).toContainText('"status":"INVALID"');
  await page.getByRole('combobox', { name: 'Update on' }).selectOption('blur');
  await pick(page, 'Tags', 'Chile');
  await expect(state(page, 'Reactive state')).toContainText('"value":[]');
  await page.getByRole('heading', { name: 'Reactive form' }).click();
  await expect(state(page, 'Reactive state')).toContainText(
    '"value":["Chile"],"status":"VALID","errors":null,"touched":true,"dirty":true',
  );
  await page.getByRole('button', { name: 'Disable or enable' }).click();
  await expect(state(page, 'Reactive state')).toContainText('"status":"DISABLED"');
  await expect(page.getByRole('combobox', { name: 'Tags' })).toBeDisabled();
  await page.getByRole('button', { name: 'Disable or enable' }).click();
  await page.getByRole('button', { name: 'Patch value' }).click();
  await expect(state(page, 'Reactive state')).toContainText('"value":["Peru"]');
  await page.getByRole('button', { name: 'Reset', exact: true }).click();
  await expect(state(page, 'Reactive state')).toContainText(
    '"value":[],"status":"INVALID","errors":{"required":true',
  );
  await expect(state(page, 'Reactive state')).toContainText('"dirty":false');
});

test('template form: two-way binding, NgForm validity and resetForm', async ({ page }) => {
  await open(page);
  const panel = state(page, 'Template state');
  await expect(panel).toContainText('form invalid');
  await pick(page, 'Selected', 'Chile');
  await expect(panel).toContainText('"war":');
  await pick(page, 'Selected', 'Peru');
  await expect(panel).toContainText('"value":["Chile","Peru"],"status":"VALID"');
  await expect(panel).toContainText('form valid');
  await page.getByRole('button', { name: 'Reset form' }).click();
  await expect(panel).toContainText('"dirty":false');
  await expect(panel).toContainText('form invalid');
  await expect(state(page, 'Later model')).toHaveText('Japan');
});
