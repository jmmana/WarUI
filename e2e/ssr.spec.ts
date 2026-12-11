import { expect, test } from '@playwright/test';

const docs = 'http://127.0.0.1:4321';
const fixtures = [
  'alert-dialog',
  'alert-dialog-open',
  'bottom-sheet',
  'bottom-sheet-open',
  'carousel',
  'carousel-active',
  'gauge',
  'masked-input',
  'masked-input-de',
  'numeric-text-box',
  'numeric-text-box-de',
  'scroll-area',
  'search-box',
  'search-box-es',
  'sidebar',
  'sidebar-es',
  'splitter',
  'splitter-es',
  'tabs',
  'tabs-es',
  'text-box',
  'text-box-prefer-state',
  'timeline',
  'timeline-es',
];

const hydrate = () => window.warSsrHydrate!();

for (const fixture of fixtures)
  test(`${fixture} hydrates its server HTML in place`, async ({ page }) => {
    const logged: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error') logged.push(message.text());
    });
    await page.goto(`${docs}/ssr/${fixture}/?delay=manual`);
    await page.waitForFunction(() => !!window.warSsrHydrate);
    const report = await page.evaluate(hydrate);
    expect(report.errors).toEqual([]);
    expect(report.hydrated).toBe(true);
    expect(report.nodesPreserved).toBe(true);
    expect(logged).toEqual([]);
  });

test('text typed before hydration is kept', async ({ page }) => {
  await page.goto(`${docs}/ssr/text-box/?delay=manual`);
  await page.waitForFunction(() => !!window.warSsrHydrate);
  const input = page.locator('war-text-box input').first();
  await input.fill('typed early');
  await page.evaluate(hydrate);
  await expect(input).toHaveValue('typed early');
  await expect(input).toBeFocused();
  expect(
    await page
      .locator('war-text-box')
      .evaluate((element) => (element as HTMLInputElement).value),
  ).toBe('typed early');
});

test('prefer-state replaces text typed before hydration', async ({ page }) => {
  await page.goto(`${docs}/ssr/text-box-prefer-state/?delay=manual`);
  await page.waitForFunction(() => !!window.warSsrHydrate);
  const input = page.locator('war-text-box input').first();
  await input.fill('typed early');
  await page.evaluate(hydrate);
  await expect(input).toHaveValue('ada@example.com');
});

test('a field is usable with JavaScript disabled', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(`${docs}/ssr/text-box/`);
  await expect(page.locator('input[name="email"]:visible')).toHaveValue(
    'ada@example.com',
  );
  await context.close();
});

test('a scroll made before hydration is kept', async ({ page }) => {
  await page.goto(`${docs}/ssr/scroll-area/?delay=manual`);
  await page.waitForFunction(() => !!window.warSsrHydrate);
  const top = () =>
    page.locator('war-scroll-area').evaluate((element) => {
      const nodes = element.shadowRoot!.querySelectorAll<HTMLElement>('*');
      return [...nodes].find((node) => node.scrollHeight > node.clientHeight)!
        .scrollTop;
    });
  await page.locator('war-scroll-area').hover();
  await page.mouse.wheel(0, 120);
  await expect.poll(top).toBeGreaterThan(0);
  // The wheel scroll may still be animating (WebKit pauses between steps):
  // wait until the position has not changed for half a second.
  let before = await top();
  let since = Date.now();
  await expect
    .poll(
      async () => {
        const now = await top();
        if (now !== before) {
          before = now;
          since = Date.now();
        }
        return Date.now() - since;
      },
      { intervals: [50], timeout: 10_000 },
    )
    .toBeGreaterThanOrEqual(500);
  await page.evaluate(hydrate);
  expect(await top()).toBe(before);
});

for (const [fixture, role] of [
  ['alert-dialog-open', 'alertdialog'],
  ['bottom-sheet-open', 'dialog'],
] as const)
  test(`${fixture} is modal after hydration`, async ({ page }) => {
    await page.goto(`${docs}/ssr/${fixture}/?delay=manual`);
    await page.waitForFunction(() => !!window.warSsrHydrate);
    await expect(page.getByRole(role)).toBeVisible();
    await page.evaluate(hydrate);
    const state = () =>
      page.evaluate(() => {
        const host = document.querySelector('main > :first-child')!;
        const roots = [host.shadowRoot!];
        for (const node of host.shadowRoot!.querySelectorAll('*'))
          if (node.shadowRoot) roots.push(node.shadowRoot);
        return {
          modal: roots.some((root) => root.querySelector('dialog:modal')),
          focused: document.activeElement === host,
        };
      });
    await expect.poll(state).toEqual({ modal: true, focused: true });
    await page.keyboard.press('Escape');
    await expect(page.getByRole(role)).toBeHidden();
  });
