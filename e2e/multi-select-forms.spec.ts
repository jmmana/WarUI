// MULT-A15-F19: the `form` attribute links a field outside the form, which only a real browser does.
import { expect, test } from '@playwright/test';

// The keyboard presses the buttons: the sticky page header can cover them after a scroll.
test('a field outside the form submits, resets and detaches with the form attribute', async ({ page }) => {
  await page.goto('http://127.0.0.1:4321/components/multi-select/MULT-A15-F19/');
  const panel = page.locator('[data-log]');
  const field = page.locator('war-multi-select').first();
  await field.locator('[part=input]').click();
  await field.getByRole('option', { name: 'Brazil' }).click();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Submit', exact: true }).press('Enter');
  await expect(panel).toContainText('Brazil');
  await page.getByRole('button', { name: 'Reset', exact: true }).click();
  await page.getByRole('button', { name: 'Submit', exact: true }).press('Enter');
  await expect(panel).not.toContainText('Brazil');
  await expect(panel).toContainText('Japan');

  await page.getByLabel('form attribute').fill('nowhere');
  await page.getByRole('button', { name: 'Submit', exact: true }).press('Enter');
  await expect(panel).not.toContainText('Japan');
});

// F22 and F23 are running Angular apps: they need the built Angular package, so they are proved here.
test('the reactive-forms example binds a FormControl to the field', async ({ page }) => {
  await page.goto('http://127.0.0.1:4321/components/multi-select/MULT-A15-F22/');
  const panel = page.locator('[data-log]');
  const field = page.locator('war-multi-select').first();
  await expect(panel).toContainText('"status": "INVALID"');
  await expect(panel).toContainText('"required"');
  await page.getByRole('button', { name: 'patchValue' }).press('Enter');
  await expect(panel).toContainText('"status": "VALID"');
  await expect(field.locator('[part~=chip]')).toContainText(['Forms']);
  await page.getByRole('button', { name: 'disable()' }).press('Enter');
  await expect(panel).toContainText('"status": "DISABLED"');
  await expect(panel).toContainText(/"value": \{\s*"owner": "Ana"\s*\}/);
  await expect(panel).toContainText(/"rawValue": \{\s*"tags": \[\s*"Forms"\s*\]/);
  await expect(field).toHaveAttribute('data-disabled', '');
  await page.getByRole('button', { name: 'enable()' }).press('Enter');
  await page.getByRole('button', { name: 'reset', exact: true }).press('Enter');
  await expect(panel).toContainText('"status": "INVALID"');
  await expect(field.locator('[part~=chip]')).toHaveCount(0);
});

test('the template-forms example keeps ngModel, errors and form validity together', async ({ page }) => {
  await page.goto('http://127.0.0.1:4321/components/multi-select/MULT-A15-F23/');
  const panel = page.locator('[data-log]');
  const field = page.locator('war-multi-select').first();
  await expect(panel).toContainText('"formValid": false');
  await expect(panel).toContainText('"required"');
  await field.locator('[part=input]').click();
  await field.getByRole('option', { name: 'Forms' }).click();
  await page.keyboard.press('Escape');
  await expect(panel).toContainText(/"selected": \[\s*"Forms"\s*\]/);
  await expect(panel).toContainText('"errors": null');
  await expect(panel).toContainText('"formValid": true');
  await page.getByRole('button', { name: 'model reset' }).press('Enter');
  await expect(panel).toContainText('"formValid": false');
  await expect(field.locator('[part~=chip]')).toHaveCount(0);
});
