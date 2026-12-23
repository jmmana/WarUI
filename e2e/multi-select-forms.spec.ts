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
