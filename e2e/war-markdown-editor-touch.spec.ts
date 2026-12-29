/** MARK-A27 under a coarse pointer, from the component entry. */
import { expect, test, type Page } from '@playwright/test';

const EDITOR =
  '/packages/components/src/components/markdown-editor/war-markdown-editor.ts';

test.use({ hasTouch: true, viewport: { width: 768, height: 1024 } });
// Firefox has no mobile emulation, so its pointer stays fine.
test.skip(({ browserName }) => browserName === 'firefox');
test.use({
  isMobile: async ({ browserName }, use) => use(browserName !== 'firefox'),
});

/** Puts one editor on the page and waits for its views. */
async function mount(page: Page, props: Record<string, unknown> = {}) {
  await page.goto('/e2e/fixtures/war-markdown-editor.html');
  // The dev server may reload the page once while it prepares dependencies.
  await page.waitForLoadState('networkidle');
  await page.evaluate(
    async ([path, options]) => {
      await import(/* @vite-ignore */ path as string);
      const el = document.createElement('war-markdown-editor');
      Object.assign(el, {
        defaultValue: 'Some text',
        defaultMode: 'split',
        ...(options as object),
      });
      el.style.height = '700px';
      document.body.replaceChildren(el);
      await el.updateComplete;
    },
    [EDITOR, props] as const,
  );
  await page.waitForLoadState('networkidle');
}

const editor = (page: Page) => page.locator('war-markdown-editor');

test('MARK-A27-F02 the divider takes a finger 8px off its line', async ({
  page,
}) => {
  await mount(page);
  const box = (await editor(page).locator('.divider').boundingBox())!;
  const hit = await editor(page).evaluate(
    (el, [x, y]) => el.shadowRoot!.elementFromPoint(x!, y!)?.className,
    [box.x + box.width + 8, box.y + box.height / 2],
  );
  expect(hit).toBe('divider');
});
