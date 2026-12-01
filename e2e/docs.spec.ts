import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('finds an example and opens its deep link, live controls and sources', async ({
  page,
}) => {
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Components and examples' });
  await nav.getByRole('searchbox').fill('no matches');
  await expect(nav.getByText('No matching examples.')).toBeVisible();
  await nav.getByRole('searchbox').fill('fixture');
  await nav.getByRole('link', { name: 'Form-associated fixture' }).click();
  await expect(page).toHaveURL(/\/components\/fixture\/fixture-form\/$/);
  await expect(
    page.getByRole('heading', { name: 'Form-associated fixture' }),
  ).toBeVisible();

  await page.getByRole('textbox', { name: 'Input label' }).fill('Custom label');
  await expect(page.getByRole('textbox', { name: 'Custom label' })).toHaveValue(
    'WarUI',
  );
  await page.getByRole('button', { name: 'Reset example' }).click();
  await expect(
    page.getByRole('textbox', { name: 'Fixture value' }),
  ).toHaveValue('WarUI');

  await page.getByRole('tab', { name: 'React' }).click();
  await expect(page.getByRole('tabpanel', { name: 'React' })).toContainText(
    '<WarFixture',
  );
  await expect(
    page.getByRole('table', { name: 'war-fixture manifest' }),
  ).toContainText('war-change');
  expect(
    (await new AxeBuilder({ page }).setLegacyMode().analyze()).violations,
  ).toEqual([]);
});

test('persists theme, density and direction through navigation', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByLabel('Theme').selectOption('high-contrast');
  await page.getByLabel('Density').selectOption('compact');
  await page.getByLabel('Direction').selectOption('rtl');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute(
    'data-war-theme',
    'high-contrast',
  );
  await expect(page.locator('html')).toHaveAttribute(
    'data-war-density',
    'compact',
  );
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
});
