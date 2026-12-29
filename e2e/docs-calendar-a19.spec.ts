import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

type Page = import('@playwright/test').Page;

const open = async (page: Page, code: string) => {
  await page.goto(`/components/calendar/${code}/`);
  const root = page.locator('.war-calendar[data-war-theme]').first();
  await expect(root).toBeVisible();
  return root;
};

test('CALE-A19-F23 a one class consumer rule beats the layered library', async ({ page }) => {
  const root = await open(page, 'CALE-A19-F23');
  await page.addStyleTag({ content: '.my-event { background: rgb(255, 105, 180); }' });
  await expect(root.locator('.my-event').first()).toHaveCSS('background-color', 'rgb(255, 105, 180)');
});

test('CALE-A19-F06 compact and comfortable keep their target sizes', async ({ page }) => {
  const root = await open(page, 'CALE-A19-F06');
  for (const [density, size] of [['compact', 24], ['comfortable', 44]] as const) {
    await page.getByLabel('Density').selectOption(density);
    await expect(root).toHaveAttribute('data-war-density', density);
    const box = await root.locator('[data-part="button"]').first().boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(size);
    expect(box!.width).toBeGreaterThanOrEqual(size);
  }
});

test('CALE-A19-F04 today keeps an outline under forced colors', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active' });
  const root = await open(page, 'CALE-A19-F02');
  await expect(root.locator('[data-part="day-cell"][data-today]')).toHaveCSS('outline-style', 'double');
});

test('CALE-A19-F26 the exported CSS repaints the preview pixel for pixel', async ({ page }) => {
  const root = await open(page, 'CALE-A19-F26');
  await page.locator('summary', { hasText: 'color' }).first().click();
  for (const [name, value] of [['body-bg', '#fdf6e3'], ['header-bg', '#eee8d5']] as const) {
    await page.locator(`input[name="${name}"]`).fill(value);
    await page.locator(`input[name="${name}"]`).press('Tab');
  }
  const css = await page.getByLabel(/Exported theme/).inputValue();
  const preview = await root.screenshot({ animations: 'disabled' });
  await root.evaluate((el) => el.parentElement!.parentElement!.removeAttribute('style'));
  expect((await root.screenshot({ animations: 'disabled' })).equals(preview)).toBe(false);
  await page.addStyleTag({ content: css });
  await expect.poll(async () => (await root.screenshot({ animations: 'disabled' })).equals(preview)).toBe(true);
});
