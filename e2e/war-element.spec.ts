import { expect, test } from '@playwright/test';

test('submits and resets a native form-associated WarElement', async ({
  page,
}) => {
  await page.goto('/e2e/fixtures/war-element.html');
  const field = page.getByRole('textbox', { name: 'Entry' });
  const output = page.getByLabel('Submitted value');

  await expect(field).toHaveValue('initial');
  await field.fill('updated');
  await page.getByRole('button', { name: 'Submit' }).click();
  await expect(output).toHaveText('updated');
  await page.getByRole('button', { name: 'Reset' }).click();
  await expect(field).toHaveValue('initial');
  await page.getByRole('button', { name: 'Submit' }).click();
  await expect(output).toHaveText('initial');

  await page.locator('fieldset').evaluate((fieldset) => {
    fieldset.setAttribute('disabled', '');
  });
  await expect(field).toBeDisabled();
  await page.getByRole('button', { name: 'Submit' }).click();
  await expect(output).toHaveText('');
});
