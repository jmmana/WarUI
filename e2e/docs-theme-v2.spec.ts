import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });
const page1 = '/components/grid/GRID-A01-F01/';

test('toggle selects light, dark and system and persists across reloads', async ({
  page,
}) => {
  await page.goto(page1);
  const html = page.locator('html');
  await page.getByRole('radio', { name: 'Dark' }).click();
  await expect(html).toHaveAttribute('data-war-theme', 'dark');
  await page.reload();
  await expect(html).toHaveAttribute('data-war-theme', 'dark');
  await expect(page.getByRole('radio', { name: 'Dark' })).toHaveAttribute(
    'aria-checked',
    'true',
  );
  await page.getByRole('radio', { name: 'Light' }).click();
  await expect(html).toHaveAttribute('data-war-theme', 'light');
  await page.getByRole('radio', { name: 'System' }).click();
  await expect(html).not.toHaveAttribute('data-war-theme', /.+/);
  await expect(page.getByRole('radio', { name: 'System' })).toHaveAttribute(
    'aria-checked',
    'true',
  );
});

test('arrow keys move through the toggle', async ({ page }) => {
  await page.goto(page1);
  await page.getByRole('radio', { name: 'System' }).focus();
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByRole('radio', { name: 'Dark' })).toHaveAttribute(
    'aria-checked',
    'true',
  );
  await page.keyboard.press('Home');
  await expect(page.getByRole('radio', { name: 'Light' })).toHaveAttribute(
    'aria-checked',
    'true',
  );
});

test('a stored theme is applied before first paint', async ({ browser }) => {
  const context = await browser.newContext({ colorScheme: 'light' });
  const page = await context.newPage();
  await page.addInitScript(() =>
    localStorage.setItem('warui-docs-theme', 'dark'),
  );
  await page.route('**/*', (route) => route.continue());
  await page.goto(page1, { waitUntil: 'commit' });
  // The inline head script runs while the document is still parsing, before the body exists.
  await page.waitForFunction(
    () => document.documentElement.getAttribute('data-war-theme') === 'dark',
  );
  await expect
    .poll(() =>
      page
        .evaluate(() => getComputedStyle(document.documentElement).colorScheme)
        .catch(() => ''),
    )
    .toBe('dark');
  await context.close();
});

test('high contrast is a switch in the Display menu', async ({ page }) => {
  await page.goto(page1);
  await page.getByText('Display', { exact: true }).click();
  await page.getByLabel('High contrast').check();
  await expect(page.locator('html')).toHaveAttribute(
    'data-war-theme',
    'high-contrast',
  );
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute(
    'data-war-theme',
    'high-contrast',
  );
});

for (const scheme of ['light', 'dark'] as const) {
  test(`axe is clean in ${scheme}`, async ({ page, browserName }) => {
    test.skip(
      browserName === 'firefox',
      'Firefox crashes in the axe scan (#1829)',
    );
    await page.goto(page1);
    await page
      .getByRole('radio', { name: scheme === 'dark' ? 'Dark' : 'Light' })
      .click();
    const results = await new AxeBuilder({ page }).setLegacyMode().analyze();
    expect(
      results.violations.filter(
        (v) => v.impact === 'critical' || v.impact === 'serious',
      ),
    ).toEqual([]);
  });
}

test('the overview theme control persists to component pages', async ({
  page,
}) => {
  await page.goto('http://127.0.0.1:4321/components/');
  await page.getByRole('radio', { name: 'Dark' }).click();
  await page.goto('http://127.0.0.1:4321/components/grid/');
  await expect(page.locator('html')).toHaveAttribute('data-war-theme', 'dark');
  await expect(page.getByRole('radio', { name: 'Dark' })).toBeChecked();
});
