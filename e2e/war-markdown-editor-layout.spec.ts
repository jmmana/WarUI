/** MARK-A19 where only a browser has a layout: fullscreen, tabs, heights and the sticky bar. */
import { expect, test, type Page } from '@playwright/test';

const FULL = '/packages/components/src/components/markdown-editor/full.ts';

/** Puts one editor inside a small, clipping and transformed card. */
async function mount(page: Page, props: Record<string, unknown>) {
  await page.goto('/e2e/fixtures/war-markdown-editor.html');
  await page.waitForLoadState('networkidle');
  await page.evaluate(
    async ([path, options]) => {
      await import(/* @vite-ignore */ path as string);
      const el = document.createElement('war-markdown-editor');
      Object.assign(el, { defaultValue: 'Some text', ...(options as object) });
      el.style.blockSize = 'auto';
      const card = document.createElement('div');
      card.style.cssText =
        'inline-size:500px;overflow:hidden;transform:translateZ(0)';
      card.append(el);
      document.body.replaceChildren(card);
      await el.updateComplete;
    },
    [FULL, props] as const,
  );
  await page.waitForLoadState('networkidle');
  return page.locator('war-markdown-editor');
}

const getBox = async (page: Page, selector: string) =>
  (await page.locator(`war-markdown-editor ${selector}`).boundingBox())!;

test('MARK-A19-F05 fullscreen leaves a clipping card and comes back', async ({
  page,
}) => {
  const el = await mount(page, { viewButtons: 'fullscreen', height: '240px' });
  await el.locator('[data-view="fullscreen"]').click();
  const size = page.viewportSize()!;
  await expect
    .poll(() => getBox(page, '.base'))
    .toEqual({ x: 0, y: 0, ...size });
  await el.locator('textarea.source').press('Escape');
  await expect.poll(async () => (await getBox(page, '.base')).height).toBe(240);
  expect(
    await page.evaluate(() => document.documentElement.style.overflow),
  ).toBe('');
});

test('MARK-A19-F07 a narrow split editor turns into tabs, a wide one does not', async ({
  page,
}) => {
  const el = await mount(page, {
    defaultMode: 'split',
    responsiveMode: 'auto',
  });
  const tabs = el.locator('[data-role="pane-tabs"] [role="tab"]');
  await expect(tabs).toHaveText(['Write', 'Preview']);
  await expect(el.locator('textarea.source')).toBeVisible();
  await expect(el.locator('.preview')).toBeHidden();
  const source = el.locator('textarea.source');
  await source.evaluate((node) =>
    (node as HTMLTextAreaElement).setSelectionRange(2, 6),
  );
  await el.evaluate((node) => (node.parentElement!.style.inlineSize = '900px'));
  await expect(tabs).toHaveCount(0);
  await expect(el.locator('.preview')).toBeVisible();
  expect(
    await source.evaluate((node) => (node as HTMLTextAreaElement).selectionEnd),
  ).toBe(6);
});

test('MARK-A19-F03 the editor grows, stops at its limit and shrinks', async ({
  page,
}) => {
  const el = await mount(page, {
    defaultMode: 'split',
    autoResize: true,
    maxHeight: '450px',
  });
  const height = async () => (await getBox(page, '.base')).height;
  await expect.poll(height).toBe(180);
  const set = (lines: number) =>
    el.evaluate(
      (node, n) =>
        (node as HTMLElement & { setValue(v: string): void }).setValue(
          Array.from({ length: n }, (_, i) => `line ${i}`).join('\n\n'),
        ),
      lines,
    );
  await set(6);
  await expect.poll(height).toBeGreaterThan(200);
  await set(100);
  await expect.poll(height).toBe(450);
  const scrolls = await el
    .locator('textarea.source')
    .evaluate((node) => node.scrollHeight > node.clientHeight);
  expect(scrolls).toBe(true);
  await set(1);
  await expect.poll(height).toBe(180);
});

test('MARK-A19-F06 the toolbar sticks inside a scrolling frame', async ({
  page,
}) => {
  const el = await mount(page, {
    toolbar: true,
    autoResize: true,
    stickyToolbar: true,
    defaultValue: 'line\n'.repeat(80),
  });
  await expect(el.locator('.toolbar-anchor')).not.toHaveAttribute('data-stuck');
  await el.evaluate((node) => {
    const card = node.parentElement!;
    card.style.cssText = 'block-size:300px;overflow:auto';
    card.scrollTop = 400;
  });
  await expect(el.locator('.toolbar-anchor')).toHaveAttribute('data-stuck');
});
