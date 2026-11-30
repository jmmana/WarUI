import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('activates associated form buttons by keyboard and shows token-based focus', async ({
  page,
}) => {
  await page.goto('/e2e/fixtures/war-button.html');
  const save = page.getByRole('button', { name: 'Save' });
  const input = page.getByRole('textbox', { name: 'Value' });
  const submission = page.getByLabel('Submission');
  await input.fill('edited');
  await page.keyboard.press('Tab');
  await save.focus();
  await expect(save).toBeFocused();
  await expect(save).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('Enter');
  await expect(submission).toHaveText('edited save');
  await input.fill('second');
  await save.focus();
  await page.keyboard.press('Space');
  await expect(submission).toHaveText('second save');
  await page.getByRole('button', { name: 'Reset' }).focus();
  await page.keyboard.press('Space');
  await expect(input).toHaveValue('default');
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});
