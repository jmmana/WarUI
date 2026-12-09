import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('Local rule-based provider (no network)', async ({ page }) => {
  await page.goto('/components/grid/GRID-A27-F13/');
  await expect(page.getByRole('grid')).toHaveAttribute('aria-rowcount', /\d+/);
  await page.getByLabel('Prompt').fill('sort by years');
  await page
    .getByRole('button', { name: 'Translate with local rules' })
    .click();
  await expect(
    page.getByRole('status', { name: 'Resource requests during translation' }),
  ).toHaveText('0');
  await expect(page.getByText('"commands"')).toHaveCount(0);
  await page
    .getByRole('button', { name: 'Add synonym "years" for age' })
    .click();
  await page
    .getByRole('button', { name: 'Translate with local rules' })
    .click();
  await expect(page.getByText('"columnId": "age"')).toBeVisible();
  await page.getByRole('button', { name: 'Run it on the grid' }).click();
  await expect(
    page.getByRole('columnheader', { name: /Age/ }).first(),
  ).toHaveAttribute('aria-sort', 'ascending');
});
