/** DOCS-A04: framework choice, files, highlighting, line numbers, copy and long code. */
import { expect, test, type Page } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });
const url = '/components/grid/GRID-A01-F01/';
const shown = '[data-group]:not([hidden]) [data-file]:not([hidden])';

const copyButton = (page: Page) =>
  page
    .getByRole('toolbar', { name: 'Example actions' })
    .getByRole('button', { name: /^Copy \S+$/ });

test('the framework choice stays, and a query wins without being stored', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto('/components/speed-dial/');
  await page.locator('main a[href*="/components/speed-dial/"]').first().click();
  await page.waitForURL(/\/speed-dial\/[^/]+\/$/);
  await page.getByRole('tab', { name: 'Example', exact: true }).click();
  await page.getByRole('radio', { name: 'React' }).check();
  await expect(page.locator(shown)).toHaveAttribute('data-name', 'App.tsx');
  await page.reload();
  await expect(page.getByRole('radio', { name: 'React' })).toBeChecked();
  await expect(page.locator(shown)).toHaveAttribute('data-name', 'App.tsx');
  await page.goto(`${page.url().split(/[?#]/)[0]}?framework=vue#example`);
  await expect(page.getByRole('radio', { name: 'Vue' })).toBeChecked();
  expect(
    await page.evaluate(() => localStorage.getItem('warui-docs-framework')),
  ).toBe('react');
});

test('identical code shows once with its note, a select on narrow screens', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1024, height: 900 });
  await page.goto(`${url}#example`);
  await expect(
    page.locator('[data-group]:not([hidden]) .same-note'),
  ).toContainText('Framework-agnostic: the same code runs in');
  await expect(page.getByLabel('Framework', { exact: true })).toBeVisible();
});

test('copy gives the text of the file, without numbers', async ({
  page,
  context,
  browserName,
}) => {
  test.skip(browserName !== 'chromium', 'clipboard permissions');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto(`${url}#example`);
  const file = page.locator(shown);
  const name = await file.getAttribute('data-name');
  const code = await file.locator('code').textContent();
  await copyButton(page).click();
  await expect(page.locator('[data-copy-status]')).toHaveText(`${name} copied`);
  await expect(copyButton(page)).toContainText('Copied');
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied.replace(/\n$/, '')).toBe(code);
  expect(copied).not.toMatch(/^\s*1\s/);
  await page.getByLabel('Code options').click();
  await page.getByRole('button', { name: 'Copy all files' }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
    `// file: ${name}\n`,
  );
});

test('without a clipboard the code is selected', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: undefined });
  });
  await page.goto(`${url}#example`);
  await copyButton(page).click();
  await expect(page.locator('[data-copy-status]')).toHaveText(
    'Press Ctrl+C to copy',
  );
  expect(
    (await page.evaluate(() => String(window.getSelection()))).length,
  ).toBeGreaterThan(20);
});

test('line numbers and wrapping toggle and stay', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto(`${url}#example`);
  const gutter = () =>
    page
      .locator(`${shown} .line`)
      .first()
      .evaluate((el) => getComputedStyle(el, '::before').display);
  expect(await gutter()).toBe('inline-block');
  await page.getByRole('button', { name: 'More actions' }).last().click();
  await page.getByLabel('Code options').click();
  await page.getByRole('button', { name: 'Line numbers' }).click();
  await page.getByRole('button', { name: 'Wrap lines' }).click();
  expect(await gutter()).toBe('none');
  await page.reload();
  expect(await gutter()).toBe('none');
  const wide = await page
    .locator(`${shown} pre`)
    .evaluate((el) => el.scrollWidth - el.clientWidth);
  expect(wide).toBeLessThanOrEqual(0);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
});

test('a long file starts folded and opens in place', async ({ page }) => {
  await page.goto(`${url}#example`);
  const file = page.locator(shown);
  const region = file.getByRole('region', { name: /source$/ });
  await expect(region).toBeVisible();
  const expand = file.getByRole('button', { name: 'Show full file' });
  test.skip((await expand.count()) === 0, 'the example is short');
  const height = (await region.boundingBox())!.height;
  await expand.click();
  expect((await region.boundingBox())!.height).toBeGreaterThan(height);
  await expect(file.getByRole('button', { name: 'Collapse' })).toBeVisible();
});

test('every token keeps 4.5:1 on its background, light and dark', async ({
  page,
}) => {
  await page.goto(`${url}#example`);
  for (const theme of ['light', 'dark']) {
    await page.evaluate(
      (value) => document.documentElement.setAttribute('data-war-theme', value),
      theme,
    );
    const worst = await page.locator(`${shown} pre`).evaluate((pre) => {
      const light = (color: string) => {
        const [r, g, b] = color.match(/[\d.]+/g)!.map((v) => {
          const c = Number(v) / 255;
          return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * r! + 0.7152 * g! + 0.0722 * b! + 0.05;
      };
      const back = light(getComputedStyle(pre).backgroundColor);
      return Math.min(
        ...[...pre.querySelectorAll('.line span')]
          .filter((span) => span.textContent!.trim())
          .map((span) => {
            const front = light(getComputedStyle(span).color);
            return Math.max(front, back) / Math.min(front, back);
          }),
      );
    });
    expect(worst, theme).toBeGreaterThanOrEqual(4.5);
  }
});
