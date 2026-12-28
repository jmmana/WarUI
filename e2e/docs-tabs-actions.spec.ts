/** DOCS-A03: keyboard, deep links, stored choice, lazy demo, tab bar actions and no-JavaScript layout. */
import { expect, test, type Page } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });
const url = '/components/grid/GRID-A01-F01/';

const tab = (page: Page, name: 'Example' | 'Demo') =>
  page.getByRole('tab', { name, exact: true });

async function expectSelected(page: Page, name: 'Example' | 'Demo') {
  await expect(tab(page, name)).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('[data-docs-tab][tabindex="0"]')).toHaveCount(1);
}

test('the static page holds both panels and hides the Example one', async ({
  request,
}) => {
  const html = await (await request.get(url)).text();
  expect(html).toContain(
    'data-docs-panel="example" data-tabpanel="example" hidden',
  );
  expect(html).toContain('data-docs-panel="demo"');
  expect(html).toContain('astro-code');
  expect(html).not.toContain('>Source</h2>');
});

test('arrows, Home and End move and activate, mirrored right to left', async ({
  page,
}) => {
  await page.goto(url);
  for (const [direction, key] of [
    ['ltr', 'ArrowRight'],
    ['rtl', 'ArrowLeft'],
  ] as const) {
    await page.evaluate(
      (dir) => (document.documentElement.dir = dir),
      direction,
    );
    await tab(page, 'Example').click();
    await page.keyboard.press(key);
    await expect(tab(page, 'Demo')).toBeFocused();
    await expectSelected(page, 'Demo');
    await page.keyboard.press('Home');
    await expectSelected(page, 'Example');
    await page.keyboard.press('End');
    await expectSelected(page, 'Demo');
  }
});

test('the demo keeps its state and renders once', async ({ page }) => {
  await page.goto(url);
  const demo = page.locator('[data-demo] > *').first();
  await expect(demo).toBeVisible();
  await demo.evaluate((el) => (el.dataset.marked = 'yes'));
  await tab(page, 'Example').click();
  await tab(page, 'Demo').click();
  await expect(demo).toHaveAttribute('data-marked', 'yes');
});

test('the hash wins, old anchors are rewritten and history does not grow', async ({
  page,
}) => {
  await page.goto(`${url}#preview`);
  await expect(page).toHaveURL(/#demo$/);
  await expect(tab(page, 'Demo')).toBeFocused();
  const length = await page.evaluate(() => history.length);
  await tab(page, 'Example').click();
  await tab(page, 'Demo').click();
  await tab(page, 'Example').click();
  expect(await page.evaluate(() => history.length)).toBe(length);
  // Opening by hash keeps the stored choice.
  await page.goto(`${url}?again#demo`);
  await expectSelected(page, 'Demo');
  await page.goto(url);
  await expectSelected(page, 'Example');
  await page.goto(`${url}#source`);
  await expect(page).toHaveURL(/#example$/);
});

test('an unknown stored value falls back to Demo', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('warui-docs-tab', 'preview');
  });
  await page.goto(url);
  await expectSelected(page, 'Demo');
});

test('blocked storage falls back to Demo', async ({ page }) => {
  const errors: string[] = [];
  // The dev server's own toolbar reads storage without a guard.
  page.on('pageerror', (error) => {
    if (!error.stack?.includes('dev-toolbar')) errors.push(error.message);
  });
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('blocked');
      },
    });
  });
  await page.goto(url);
  await expectSelected(page, 'Demo');
  await tab(page, 'Example').click();
  await expectSelected(page, 'Example');
  expect(errors.filter((message) => message.includes('blocked'))).toEqual([]);
});

test('the stored tab is in place before the scripts of the page run', async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem('warui-docs-tab', 'example');
    document.addEventListener('DOMContentLoaded', () => {
      const panel = document.querySelector('[data-docs-panel="example"]');
      document.body.dataset.early = String(panel!.getClientRects().length > 0);
    });
  });
  await page.goto(url);
  await expect(page.locator('body')).toHaveAttribute('data-early', 'true');
});

test('opened on Example, the demo waits and then renders', async ({ page }) => {
  await page.goto(`${url}#example`);
  await expect(page.locator('[data-demo] > *')).toHaveCount(0);
  await tab(page, 'Demo').click();
  await expect(page.locator('[data-demo] > *').first()).toBeVisible();
});

test('each panel has its own actions, after the tab list', async ({ page }) => {
  await page.goto(url);
  const demo = page.getByRole('toolbar', { name: 'Demo actions' });
  const example = page.getByRole('toolbar', { name: 'Example actions' });
  await expect(demo).toBeVisible();
  await expect(example).toBeHidden();
  await expect(page.locator('[role=tablist] [data-action]')).toHaveCount(0);
  const controls = demo.getByRole('button', { name: 'Controls' });
  if (await controls.count()) {
    await controls.click();
    await expect(page.locator('form[data-controls]')).toBeHidden();
    await controls.click();
    await expect(page.locator('form[data-controls]')).toBeVisible();
  }
  await demo.getByRole('button', { name: 'Reset demo' }).click();
  await expect(page.locator('[data-demo] > *').first()).toBeVisible();
  await tab(page, 'Example').click();
  await expect(
    example.getByRole('button', { name: 'Copy source' }),
  ).toBeVisible();
});

for (const width of [320, 390, 1024, 1920]) {
  test(`the tab bar is one row at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(url);
    const bar = page.locator('.tabbar');
    expect((await bar.boundingBox())!.height).toBeLessThanOrEqual(58);
    if (width < 480) {
      await bar.getByRole('button', { name: 'More actions' }).first().click();
      await expect(
        page.getByRole('button', { name: 'Reset demo' }),
      ).toBeVisible();
      await page.keyboard.press('Escape');
    }
    const box = (await page.locator('.tabbox').boundingBox())!;
    expect(box.x + box.width).toBeLessThanOrEqual(width);
  });
}

test('switching tabs does not move the tab box', async ({ page }) => {
  await page.goto(url);
  await expect(page.getByRole('grid').first()).toBeVisible();
  await page.locator('.tabbox').evaluate((el) => el.scrollIntoView());
  const top = async () => (await page.locator('.tabbox').boundingBox())!.y;
  const before = await top();
  for (const name of ['Example', 'Demo', 'Example'] as const) {
    // A click where the reader sees the tab: `click()` scrolls on its own first.
    const at = (await tab(page, name).boundingBox())!;
    await page.mouse.click(at.x + at.width / 2, at.y + at.height / 2);
    await expectSelected(page, name);
    expect(Math.abs((await top()) - before)).toBeLessThanOrEqual(2);
  }
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('both panels show in order, with headings and code', async ({
    page,
  }) => {
    await page.goto(url);
    await expect(page.locator('.tabbar')).toBeHidden();
    await expect(
      page.getByRole('heading', { name: 'Example', exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Demo', exact: true }),
    ).toBeVisible();
    await expect(page.locator('pre.astro-code').first()).toBeVisible();
    await expect(
      page.getByText('Turn on JavaScript to run the live demo.'),
    ).toBeVisible();
  });
});

/** WCAG contrast of the labels and the indicator against the bar, as drawn. */
function readContrast(page: Page) {
  return page.evaluate(() => {
    const context = document.createElement('canvas').getContext('2d')!;
    const light = (color: string) => {
      context.clearRect(0, 0, 1, 1);
      context.fillStyle = color;
      context.fillRect(0, 0, 1, 1);
      const [r, g, b] = [...context.getImageData(0, 0, 1, 1).data].map((v) => {
        const c = v / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r! + 0.7152 * g! + 0.0722 * b! + 0.05;
    };
    const ratio = (a: string, b: string) => {
      const [x, y] = [light(a), light(b)];
      return Math.max(x, y) / Math.min(x, y);
    };
    const bar = getComputedStyle(
      document.querySelector('.tabbar')!,
    ).backgroundColor;
    const tabs = [...document.querySelectorAll('.tabbar [role=tab]')];
    const on = tabs.find((el) => el.getAttribute('aria-selected') === 'true')!;
    return {
      labels: Math.min(
        ...tabs.map((el) => ratio(getComputedStyle(el).color, bar)),
      ),
      indicator: ratio(getComputedStyle(on, '::after').backgroundColor, bar),
    };
  });
}

test('labels and indicator keep their contrast in every theme', async ({
  page,
}) => {
  await page.goto(url);
  for (const theme of ['light', 'dark', 'high-contrast']) {
    await page.evaluate(
      (value) => document.documentElement.setAttribute('data-war-theme', value),
      theme,
    );
    await page.mouse.move(0, 0);
    const found = await readContrast(page);
    expect(found.labels, theme).toBeGreaterThanOrEqual(4.5);
    expect(found.indicator, theme).toBeGreaterThanOrEqual(3);
  }
});

test('forced colors and reduced motion', async ({ page, browserName }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(url);
  const duration = await tab(page, 'Demo').evaluate(
    (el) => getComputedStyle(el, '::after').transitionDuration,
  );
  expect(duration).toBe('0s');
  if (browserName !== 'chromium') return;
  await page.emulateMedia({ forcedColors: 'active' });
  await expect(tab(page, 'Demo')).toHaveCSS('border-top-style', 'solid');
  await expect(tab(page, 'Demo')).toHaveCSS('border-top-width', '2px');
});

for (const scheme of ['light', 'dark'] as const)
  for (const width of [390, 1024, 1920])
    test(`capture of both tabs, ${scheme} at ${width}`, async ({
      page,
    }, info) => {
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
      await page.setViewportSize({ width, height: 900 });
      for (const [name, path] of [
        ['grid', url],
        ['button', '/components/button/BUTT-A01-F01/'],
      ] as const) {
        // The choice of the last page is kept: ask for the demo by its hash.
        await page.goto(`${path}#demo`);
        await expect(page.locator('[data-demo] > *').first()).toBeVisible();
        for (const view of ['Demo', 'Example'] as const) {
          await tab(page, view).click();
          await page.screenshot({
            path: info.outputPath(`${name}-${view}-${scheme}-${width}.png`),
          });
        }
      }
    });
