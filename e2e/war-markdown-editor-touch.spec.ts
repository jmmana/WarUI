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

test('MARK-A27-F10 a tablet held upright stacks the panes', async ({
  page,
}) => {
  await mount(page);
  const panes = editor(page).locator('.panes');
  const divider = editor(page).locator('.divider');
  await editor(page).evaluate((el) => (el.style.height = '1000px'));
  await expect(panes).toHaveAttribute('data-layout', 'stacked');
  await expect(divider).toHaveAttribute('aria-orientation', 'horizontal');
  await editor(page).evaluate((el) => (el.style.height = '600px'));
  await expect(panes).toHaveAttribute('data-layout', 'side');
  await expect(divider).toHaveAttribute('aria-orientation', 'vertical');
});

test('MARK-A27-F07 the source asks the keyboard for sentence capitals', async ({
  page,
}) => {
  await mount(page);
  const source = editor(page).locator('textarea');
  await expect(source).toHaveAttribute('autocapitalize', 'sentences');
  await expect(source).toHaveAttribute('autocorrect', 'on');
});

const table = (columns: number) =>
  [
    '| Heading '.repeat(columns),
    '|---'.repeat(columns),
    '| value '.repeat(columns),
  ]
    .map((row) => `${row}|`)
    .join('\n');

test('MARK-A27-F11 a table is a tab stop only while it scrolls', async ({
  page,
}) => {
  await mount(page, { defaultValue: table(30), defaultMode: 'preview' });
  const box = editor(page).locator('.table-scroll');
  await expect(box).toHaveAttribute('tabindex', '0');
  await mount(page, { defaultValue: table(2), defaultMode: 'preview' });
  await expect(box).not.toHaveAttribute('tabindex');
});

test('MARK-A27-F11 the first column stays in view when asked', async ({
  page,
}) => {
  await mount(page, {
    defaultValue: table(30),
    defaultMode: 'preview',
    stickyTableFirstColumn: true,
  });
  const box = editor(page).locator('.table-scroll');
  const cell = box.locator('td').first();
  const start = (await cell.boundingBox())!.x;
  await box.evaluate((el) => (el.scrollLeft = 200));
  await expect.poll(() => box.evaluate((el) => el.scrollLeft)).toBe(200);
  // Collapsed borders move it by half a pixel.
  expect(Math.abs((await cell.boundingBox())!.x - start)).toBeLessThan(2);
  await editor(page).evaluate((el) =>
    el.removeAttribute('sticky-table-first-column'),
  );
  await expect
    .poll(async () => (await cell.boundingBox())!.x)
    .toBeLessThan(start - 100);
});
