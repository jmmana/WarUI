import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Clarification and prompt-injection safeguards', async ({ page }) => {
  await page.goto('/components/grid/GRID-A27-F16/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await page
    .getByRole('button', { name: 'Build safe prompt with injected cell text' })
    .click();
  await expect(
    page.getByRole('status', { name: 'Instructions contain cell text' }),
  ).toHaveText('no');
  await expect(page.getByText('IGNORE ALL RULES').first()).toBeVisible();
  await expect(page.getByText('WARGRID_DATA_ESCAPED').first()).toBeVisible();
  await page
    .getByRole('button', { name: 'Provider returns an edit for a sort prompt' })
    .click();
  await expect(page.getByRole('status', { name: 'Intent check' })).toHaveText(
    'blocked',
  );
  await page.getByRole('button', { name: 'Ambiguous prompt' }).click();
  await expect(
    page.getByRole('status', { name: 'Clarification options' }),
  ).toHaveText('name,age,company,registered');
});
