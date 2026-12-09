import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

const examples = [
  ['variants', 'button', 'Save changes'],
  ['sizes', 'button', 'Continue'],
  ['slots', 'button', 'Continue'],
  ['icon-only', 'button', 'Settings'],
  ['loading', 'button', 'Save changes'],
  ['disabled', 'button', 'Soft-disabled action'],
  ['link', 'link', 'Read the documentation'],
  ['form', 'button', 'Save'],
  ['theming', 'button', 'Save changes'],
  ['rtl', 'button', 'متابعة'],
] as const;

for (const [id, role, name] of examples) {
  test(`WarButton example ${id} renders and passes axe`, async ({ page }) => {
    await page.goto(`/components/button/${id}/`);
    await expect(
      page
        .getByRole('region', { name: 'Live example' })
        .getByRole(role, { name }),
    ).toBeVisible();
    expect(
      (await new AxeBuilder({ page }).include('#preview').analyze()).violations,
    ).toEqual([]);
  });
}

test('the WarButton API comes from the manifest', async ({ page }) => {
  await page.goto('/components/button/variants/');
  await page.getByText('API reference', { exact: true }).click();
  const table = page.getByRole('table', { name: 'war-button manifest' });
  await expect(
    table.getByRole('row', { name: /^Event war-click/ }),
  ).toBeVisible();
  await expect(table.getByRole('row', { name: /^Slot start/ })).toBeVisible();
  await expect(
    table.getByRole('row', { name: /^CSS part spinner/ }),
  ).toBeVisible();
  await expect(
    table.getByRole('row', { name: /^CSS property --war-button-background/ }),
  ).toBeVisible();
});
