import { expect, test, type Page } from '@playwright/test';

const value = Array.from(
  { length: 30 },
  (_, i) => `## Section ${i}\n\nShort text.\n\nMore text.\n`,
).join('\n');

/** A split view over a long document with no wrapping lines. */
async function mount(page: Page, highlight: boolean) {
  await page.goto('/e2e/fixtures/war-markdown-editor.html');
  // The dev server may reload the page once while it prepares dependencies.
  await page.waitForLoadState('networkidle');
  await page.evaluate(
    async ([text, sourceHighlighting]) => {
      await customElements.whenDefined('war-markdown-editor');
      document.body.innerHTML =
        '<war-markdown-editor mode="split" label="Notes"></war-markdown-editor>';
      Object.assign(document.querySelector('war-markdown-editor')!, {
        sourceHighlighting,
        value: text,
      });
    },
    [value, highlight] as const,
  );
  await page.locator('war-markdown-editor .preview h2').first().waitFor();
  // The scroll sync arrives with the other views.
  await page.waitForTimeout(500);
}

/**
 * Scrolls one pane until a heading is at its top, as a reader does, and returns how
 * far from its place the same heading ends up in the other pane, in pixels.
 */
const drift = (page: Page, from: 'source' | 'preview', section: number) =>
  page.evaluate(
    async ([origin, n]) => {
      const root = document.querySelector('war-markdown-editor')!.shadowRoot!;
      const area = root.querySelector('textarea')!;
      const sourcePane = area.closest<HTMLElement>('.pane')!;
      const source = area.scrollHeight > area.clientHeight ? area : sourcePane;
      const preview = root.querySelector<HTMLElement>('[data-pane=preview]')!;
      const style = getComputedStyle(area);
      const line = area.value.split('\n').indexOf(`## Section ${n}`);
      // Where the line starts below the top of what scrolls.
      const inside =
        line * parseFloat(style.lineHeight) + parseFloat(style.paddingTop);
      const lineTop = () =>
        area.getBoundingClientRect().top -
        source.getBoundingClientRect().top +
        (source === area ? -area.scrollTop : 0) +
        inside;
      const heading = [...root.querySelectorAll('.preview h2')].find(
        (h) => h.textContent!.trim() === `Section ${n}`,
      )!;
      const headingTop = () =>
        heading.getBoundingClientRect().top - preview.getBoundingClientRect().top;
      const frames = () =>
        new Promise((done) =>
          requestAnimationFrame(() =>
            requestAnimationFrame(() => requestAnimationFrame(done)),
          ),
        );
      if (origin === 'source') source.scrollTop += lineTop();
      else preview.scrollTop += headingTop();
      await frames();
      return Math.round(origin === 'source' ? headingTop() : lineTop());
    },
    [from, section] as const,
  );

for (const highlight of [false, true]) {
  const look = highlight ? 'highlighted' : 'plain';
  test(`MARK-A10-F06 the heading at the top of a ${look} source is at the top of the preview`, async ({ page }) => {
    await mount(page, highlight);
    for (const section of [3, 10, 17])
      expect(Math.abs(await drift(page, 'source', section))).toBeLessThanOrEqual(8);
  });

  test(`MARK-A10-F07 the heading at the top of the preview is at the top of a ${look} source`, async ({ page }) => {
    await mount(page, highlight);
    for (const section of [5, 12, 20])
      expect(Math.abs(await drift(page, 'preview', section))).toBeLessThanOrEqual(8);
  });
}
