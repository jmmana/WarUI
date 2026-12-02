import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

test('overrides tokens at the selected scope and shows the CSS', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A25-F06/');
  const css = page.getByRole('region', { name: 'Generated CSS' });
  await expect(css).toContainText('.brand-zone');
  await expect(css).toContainText('--war-color-accent: #c2410c');
  const accent = page.getByLabel('Accent color');
  await accent.fill('#0f766e');
  await accent.press('Tab');
  await expect(css).toContainText('--war-color-accent: #0f766e');
  await page.getByLabel('Scope').selectOption('grid');
  await expect(css).toContainText('[data-war-grid].branded');
  await expect(
    page.getByRole('grid', { name: 'Default grid' }),
  ).not.toHaveAttribute('style', /war-color-accent/);
  await expect(
    page.getByRole('grid', { name: 'Branded grid' }),
  ).toHaveAttribute('style', /war-color-accent/);
});

test('falls back for invalid values and warns about low contrast', async ({
  page,
}) => {
  await page.goto('/components/grid/GRID-A25-F06/');
  const accent = page.getByLabel('Accent color');
  await accent.fill('#dddddd');
  await accent.press('Tab');
  await expect(
    page.getByRole('status', { name: 'Contrast check' }),
  ).toContainText('Warning');
  await accent.fill('not-a-color');
  await accent.press('Tab');
  await expect(page.getByRole('alert')).toContainText('invalid value');
  await expect(
    page.getByRole('region', { name: 'Generated CSS' }),
  ).not.toContainText('not-a-color');
});
