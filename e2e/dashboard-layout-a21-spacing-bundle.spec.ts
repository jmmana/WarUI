/** Spacing tokens the page changes while the dashboard runs (DASH-A21 F02), bundled. */
import { expect, test, type Page } from '@playwright/test';
import { open, tile } from './dashboard-layout-a21-app.js';

test.beforeEach(async ({ page }) => {
  await open(
    page,
    '<style>war-dashboard-layout{display:block;width:960px}</style>',
  );
});

async function mount(page: Page, props: object = {}) {
  await page.evaluate(async (options) => {
    const el = Object.assign(document.createElement('war-dashboard-layout'), {
      items: [
        { id: 'a', title: 'A', x: 0, y: 0, w: 3, h: 2 },
        { id: 'b', title: 'B', x: 3, y: 0, w: 3, h: 2 },
        { id: 'c', title: 'C', x: 0, y: 2, w: 3, h: 2 },
      ],
      ...options,
    });
    document.body.replaceChildren(el);
    await (el as unknown as { updateComplete: Promise<unknown> })
      .updateComplete;
  }, props);
  await expect(tile(page, 'a')).toBeVisible();
}

/** A rule of the page, as a stylesheet of its own would set it. */
const rule = (page: Page, declarations: string) =>
  page.evaluate((text) => {
    const style = document.createElement('style');
    style.textContent = `war-dashboard-layout{${text}}`;
    document.head.append(style);
  }, declarations);

/** Left edge of `a`, the column gap and the row gap, in pixels. */
const spacing = (page: Page) => async () => {
  const [a, b, c] = await Promise.all(
    ['a', 'b', 'c'].map(async (id) => (await tile(page, id).boundingBox())!),
  );
  return [a!.x, b!.x - a!.x - a!.width, c!.y - a!.y - a!.height].map(
    Math.round,
  );
};

test('gap and padding tokens changed by page CSS move the panels', async ({
  page,
}) => {
  await mount(page);
  await expect.poll(spacing(page)).toEqual([0, 8, 8]);
  await rule(
    page,
    '--war-dash-gap-column:40px;--war-dash-gap-row:24px;--war-dash-padding-outer:20px',
  );
  await expect.poll(spacing(page)).toEqual([20, 40, 24]);
  await rule(page, '--war-dash-padding-outer:4px');
  await expect.poll(spacing(page)).toEqual([4, 40, 24]);
  await rule(page, '--war-dash-gap-column:0px');
  await expect.poll(spacing(page)).toEqual([4, 0, 24]);
});

test('an explicit padding of 0 and an explicit gap win over the tokens', async ({
  page,
}) => {
  await mount(page, { padding: 0, gap: 10 });
  await rule(page, '--war-dash-gap-column:40px;--war-dash-padding-outer:20px');
  await page.waitForTimeout(200);
  expect(await spacing(page)()).toEqual([0, 10, 10]);
});

test('the drop preview is styled from a keyboard grab, and its pulse stops with reduced motion', async ({
  page,
}) => {
  await mount(page, {
    editable: true,
    tokens: {
      '--war-dash-placeholder-animation': 'war-dash-pulse 1s infinite',
    },
  });
  const look = () =>
    page.locator('.placeholder').evaluate((node) => {
      const style = getComputedStyle(node);
      return [style.position, style.outlineStyle, style.animationName];
    });
  await tile(page, 'a').focus();
  await page.keyboard.press(' ');
  await expect.poll(look).toEqual(['absolute', 'dashed', 'war-dash-pulse']);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect.poll(look).toEqual(['absolute', 'dashed', 'none']);
  await page.keyboard.press('Escape');
});

test('the drop preview is styled from a pointer drag', async ({ page }) => {
  await mount(page, { editable: true });
  // The drag code is a chunk of its own: wait until its styles are in.
  await page.waitForFunction(() =>
    document
      .querySelector('war-dashboard-layout')!
      .shadowRoot!.adoptedStyleSheets.some((sheet) =>
        [...sheet.cssRules].some((r) => r.cssText.includes('.placeholder')),
      ),
  );
  const grip = (await tile(page, 'a').locator('.grip').boundingBox())!;
  await page.mouse.move(grip.x + 4, grip.y + 4);
  await page.mouse.down();
  await page.mouse.move(grip.x + 4, grip.y + 200, { steps: 8 });
  await expect(page.locator('.placeholder')).toHaveCSS('position', 'absolute');
  await expect(page.locator('.placeholder')).toHaveCSS(
    'outline-style',
    'dashed',
  );
  await page.mouse.up();
});
