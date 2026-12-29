/** DOCS-A04: the acceptance boxes of the code viewer, on pages of the site. */
import { expect, test, type Page } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });
/** A grid example whose HTML form is index.html, main.ts and styles.css. */
const files = '/components/grid/GRID-A01-F02/';
/** A grid example of more than thirty lines. */
const long = '/components/grid/GRID-A02-F10/';
const shown = '[data-group]:not([hidden]) [data-file]:not([hidden])';
const styles = '#app {\n  block-size: 20rem;\n}\n';

const copyButton = (page: Page) =>
  page
    .getByRole('toolbar', { name: 'Example actions' })
    .getByRole('button', { name: /^Copy \S+$/ });
const fileTab = (page: Page, name: string) =>
  page
    .getByRole('tablist', { name: 'Files' })
    .getByRole('tab', { name, exact: true });

test('the stored framework shows before the page scripts run, on every page', async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem('warui-docs-framework', 'react');
    document.addEventListener('DOMContentLoaded', () => {
      const groups = [...document.querySelectorAll('[data-group]')].filter(
        (group) => getComputedStyle(group).display !== 'none',
      );
      document.body.dataset.early = groups
        .map((group) => group.getAttribute('data-frameworks'))
        .join('|');
    });
  });
  for (const url of [files, long]) {
    await page.goto(`${url}#example`);
    await expect(page.locator('body')).toHaveAttribute(
      'data-early',
      /^[^|]*react[^|]*$/,
    );
  }
});

test('the framework radios fit the tab bar at 1024 px', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 900 });
  await page.goto(`${files}#example`);
  await expect(page.getByRole('radio', { name: 'Blazor' })).toBeVisible();
  const bar = (await page.locator('.tabbar').boundingBox())!;
  expect(bar.height).toBeLessThanOrEqual(58);
  const toolbar = page.getByRole('toolbar', { name: 'Example actions' });
  const end = (await toolbar.boundingBox())!;
  expect(end.x + end.width).toBeLessThanOrEqual(bar.x + bar.width + 1);
  await page.screenshot({ path: test.info().outputPath('radios-1024.png') });
});

test('file tabs rove, follow the query and scroll in their bar', async ({
  page,
}) => {
  await page.goto(`${files}?framework=html&file=styles.css#example`);
  await expect(fileTab(page, 'styles.css')).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await expect(page.locator(shown)).toHaveAttribute('data-name', 'styles.css');
  await fileTab(page, 'styles.css').focus();
  await page.keyboard.press('ArrowRight');
  await expect(fileTab(page, 'index.html')).toBeFocused();
  await page.keyboard.press('End');
  await expect(fileTab(page, 'styles.css')).toBeFocused();
  await page.keyboard.press('Home');
  await expect(fileTab(page, 'index.html')).toBeFocused();
  await expect(
    page.locator('[role=tablist][aria-label=Files] [tabindex="0"]').first(),
  ).toHaveText('index.html');
  await expect(
    page.getByRole('tab', { name: 'Example', exact: true }),
  ).toHaveAttribute('aria-selected', 'true');
  await expect(fileTab(page, 'main.ts')).toHaveAccessibleDescription('ts');
  const list = page.getByRole('tablist', { name: 'Files' }).first();
  await list.evaluate((el) => ((el as HTMLElement).style.inlineSize = '140px'));
  await page.keyboard.press('End');
  const inside = await list.evaluate((el) => {
    const on = el
      .querySelector('[aria-selected=true]')!
      .getBoundingClientRect();
    const box = el.getBoundingClientRect();
    return (
      el.scrollLeft > 0 && on.right <= box.right + 1 && el.clientHeight < 48
    );
  });
  expect(inside).toBe(true);
});

test('a single file has a header and no tab list', async ({ page }) => {
  await page.goto(`${long}#example`);
  await expect(page.locator(`${shown} .file-head`)).toContainText('main.js');
  await expect(page.getByRole('tablist', { name: 'Files' })).toHaveCount(0);
});

/** The colours and weights of the code now on screen. */
function readInk(page: Page) {
  return page.locator(`${shown} pre`).evaluate((pre) => {
    const spans = [...pre.querySelectorAll('.line span')].filter((span) =>
      span.textContent!.trim(),
    );
    const weight = (span: Element) => Number(getComputedStyle(span).fontWeight);
    return {
      colors: new Set(spans.map((span) => getComputedStyle(span).color)).size,
      back: getComputedStyle(pre).backgroundColor,
      keyword: weight(
        spans.find((one) => one.textContent!.trim() === 'import')!,
      ),
      plain: Math.min(...spans.map(weight)),
    };
  });
}

test('the theme recolours the code in place, the system setting included', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto(`${long}#example`);
  await page.evaluate(() =>
    document.documentElement.removeAttribute('data-war-theme'),
  );
  const light = await readInk(page);
  expect(light.colors).toBeGreaterThan(1);
  await page.emulateMedia({ colorScheme: 'dark' });
  expect((await readInk(page)).back).not.toBe(light.back);
  await page.evaluate(() =>
    document.documentElement.setAttribute('data-war-theme', 'light'),
  );
  expect((await readInk(page)).back).toBe(light.back);
});

test('high contrast is one colour with bold keywords', async ({ page }) => {
  await page.goto(`${long}#example`);
  await page.evaluate(() =>
    document.documentElement.setAttribute('data-war-theme', 'high-contrast'),
  );
  const ink = await readInk(page);
  expect(ink.colors).toBe(1);
  expect(ink.keyword).toBeGreaterThanOrEqual(700);
  expect(ink.plain).toBeLessThan(700);
  await page.screenshot({ path: test.info().outputPath('high-contrast.png') });
});

test('no highlighter reaches the browser', async ({ page }) => {
  const scripts: Promise<string>[] = [];
  page.on('response', (response) => {
    if (response.request().resourceType() === 'script')
      scripts.push(response.text().catch(() => ''));
  });
  await page.goto(`${files}#example`);
  await page.waitForLoadState('networkidle');
  const code = (await Promise.all(scripts)).join('\n');
  expect(code.length).toBeGreaterThan(0);
  // A yes or no: a failed match would print every script of the page.
  expect(
    /github-(light|dark)-high-contrast|scopeName|createOnigurumaEngine|onig\.wasm|@shikijs|docs-index/.test(
      code,
    ),
  ).toBe(false);
});

test('line numbers keep one width, on the left in right-to-left pages', async ({
  page,
}) => {
  await page.goto(`${long}#example`);
  await page.evaluate(() => (document.documentElement.dir = 'rtl'));
  const frame = page.locator(`${shown} .code-frame`);
  await expect(frame).toHaveCSS('direction', 'ltr');
  const widths = await frame.evaluate((el) => {
    const code = el.querySelector('code')!;
    const line = code.querySelector('.line')!;
    for (let i = 0; i < 1000; i++) code.append(line.cloneNode(true));
    const all = code.querySelectorAll('.line');
    return [all[0]!, all[all.length - 1]!].map((one) => {
      const style = getComputedStyle(one, '::before');
      return `${style.width} ${style.textAlign}`;
    });
  });
  expect(widths[0]).toBe(widths[1]);
  expect(widths[0]).toMatch(/^[\d.]+px (end|right)$/);
});

test('copy is the file byte for byte, announced once, with a steady button', async ({
  page,
  context,
  browserName,
}) => {
  if (browserName === 'chromium')
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.addInitScript(() => {
    const written: string[] = [];
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async (text: string) => void written.push(text) },
    });
    Object.assign(window, { written });
  });
  await page.goto(`${files}?file=styles.css#example`);
  await page.locator('[data-copy-status]').evaluate((status) => {
    const said: string[] = [];
    new MutationObserver(() => {
      if (status.textContent) said.push(status.textContent);
    }).observe(status, { childList: true });
    Object.assign(window, { said });
  });
  const before = (await copyButton(page).boundingBox())!.width;
  await copyButton(page).click();
  await expect(copyButton(page)).toContainText('Copied');
  expect((await copyButton(page).boundingBox())!.width).toBeCloseTo(before, 0);
  const state = await page.evaluate(() => {
    const { written, said } = window as unknown as Record<string, string[]>;
    return { written, said };
  });
  expect(state.written).toEqual([styles]);
  expect(state.said).toEqual(['styles.css copied']);
});

test('a refused clipboard leaves the code selected', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: () => Promise.reject(new Error('denied')) },
    });
  });
  await page.goto(`${files}?file=styles.css#example`);
  await copyButton(page).click();
  await expect(page.locator('[data-copy-status]')).toHaveText(
    'Press Ctrl+C to copy',
  );
  expect(await page.evaluate(() => String(window.getSelection()))).toContain(
    'block-size: 20rem;',
  );
});

test('a long line stays in its block at 390 px, wrapped with a hanging indent', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto(`${long}#example`);
  const line = page.locator(`${shown} .line`).first();
  await line.evaluate((el) => el.append('x'.repeat(200)));
  const pageWidth = () =>
    page.evaluate(() => document.documentElement.scrollWidth);
  expect(await pageWidth()).toBeLessThanOrEqual(390);
  await page.evaluate(() =>
    document.documentElement.setAttribute('data-docs-wrap', 'on'),
  );
  expect(await pageWidth()).toBeLessThanOrEqual(390);
  expect(
    await line.evaluate((el) => parseFloat(getComputedStyle(el).textIndent)),
  ).toBeLessThan(0);
});

test('a long file folds, opens, collapses and shows its focus', async ({
  page,
}) => {
  await page.goto(`${long}#example`);
  const region = page.getByRole('region', { name: 'main.js source' });
  const pre = region.locator('pre');
  const height = () => pre.evaluate((el) => el.clientHeight);
  const folded = await height();
  expect(folded).toBeLessThanOrEqual(512);
  await page.getByRole('button', { name: 'Show full file' }).click();
  expect(await height()).toBeGreaterThan(folded);
  await page.getByRole('button', { name: 'Collapse' }).click();
  expect(await height()).toBe(folded);
  await page.getByRole('button', { name: 'Show full file' }).focus();
  await page.keyboard.press('Shift+Tab');
  const focused = await page.evaluate(() => {
    const at = document.activeElement!;
    const frame = at.closest('.code-frame')!;
    return (
      Boolean(at.closest('.code-frame')) &&
      [at, frame].some((el) => getComputedStyle(el).outlineStyle !== 'none')
    );
  });
  expect(focused).toBe(true);
});

for (const scheme of ['light', 'dark'] as const)
  for (const width of [390, 1024, 1920])
    test(`capture of the viewer, ${scheme} at ${width}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`${files}#example`);
      await expect(page.locator(shown)).toBeVisible();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
      await page.screenshot({
        path: test.info().outputPath(`viewer-${scheme}-${width}.png`),
      });
    });
