import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

const pages = ['/', '/components/', '/components/button/', '/components/button/BUTT-A01-F01/', '/guides/tokens/'];

for (const path of pages) {
  test(`${path} is axe clean and its skip link works by keyboard`, async ({ page, browserName }) => {
    await page.goto(path);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    // WebKit on macOS does not move focus to links with Tab unless the user turns it on.
    const skip = page.getByRole('link', { name: 'Skip to main content' });
    if (browserName === 'webkit') await skip.focus();
    else await page.keyboard.press('Tab');
    await expect(skip).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#main$/);
  });
}

/** Presses Tab until the target has the focus, at most `limit` times. */
async function tabTo(page: Page, name: string, limit = 60) {
  const target = page.getByRole('link', { name, exact: true }).first();
  for (let step = 0; step < limit; step++) {
    if (await target.evaluate((node) => node === document.activeElement)) return target;
    await page.keyboard.press('Tab');
  }
  return target;
}

test('a guide opens from the components page with the keyboard alone', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'Tab does not reach links in WebKit by default');
  await page.goto('/components/');
  await expect(await tabTo(page, 'Design tokens')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { level: 1, name: 'Design tokens' })).toBeVisible();
});
