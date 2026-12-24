/**
 * The mouse wheel a component uses does not scroll the page, and one it leaves
 * alone does. A real wheel, on production bundles: a synthetic event cannot
 * tell whether the browser honours `preventDefault`.
 */
import { expect, test, type Page } from '@playwright/test';
import { build } from 'esbuild';

async function loadApp(entry: string) {
  const out = await build({
    stdin: {
      contents: `import './packages/components/dist/components/${entry}.js';`,
      resolveDir: '.',
    },
    bundle: true,
    splitting: true,
    minify: true,
    format: 'esm',
    outdir: 'app',
    entryNames: 'app',
    write: false,
    logLevel: 'silent',
  });
  return new Map(
    out.outputFiles.map((file) => [file.path.split('/').at(-1)!, file.text]),
  );
}

/** Mounts one element 500 px down a tall page, scrolled by 300. */
async function open(
  page: Page,
  files: Map<string, string>,
  tag: string,
  props: object,
) {
  await page.route('**/bundled-app/**', (route) => {
    const name = route.request().url().split('/bundled-app/')[1]!;
    return name === 'index.html'
      ? route.fulfill({
          contentType: 'text/html',
          body: '<!doctype html><html lang="en"><body></body></html>',
        })
      : route.fulfill({
          contentType: 'text/javascript',
          body: files.get(name)!,
        });
  });
  await page.goto('/bundled-app/index.html');
  await page.evaluate(
    async ([name, options]) => {
      await import(/* @vite-ignore */ '/bundled-app/app.js');
      const above = document.createElement('div');
      above.style.height = '500px';
      const below = document.createElement('div');
      below.style.height = '3000px';
      const element = document.createElement(name as string);
      element.style.cssText = 'display:block;width:600px';
      Object.assign(element, options);
      document.body.replaceChildren(above, element, below);
      scrollTo(0, 300);
    },
    [tag, props] as const,
  );
}

const scrolled = (page: Page) => page.evaluate(() => scrollY);

/** Turns the wheel over the middle of `selector` and lets it take effect. */
async function turn(page: Page, selector: string, deltaY: number) {
  const box = (await page.locator(selector).first().boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.wheel(0, deltaY);
  await page.waitForTimeout(400);
}

const REGIONS = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      id: 'a',
      properties: { name: 'Zone a' },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [0, 0],
            [10, 0],
            [10, 10],
            [0, 10],
            [0, 0],
          ],
        ],
      },
    },
  ],
};

test.describe('war-geo-map wheel', () => {
  let files: Map<string, string>;
  test.beforeAll(async () => {
    files = await loadApp('geo-map/war-geo-map');
  });
  const DRAWING = 'war-geo-map svg[part="svg"]';
  const zoom = (page: Page) =>
    page.evaluate(() => document.querySelector('war-geo-map')!.getView().zoom);
  async function mount(page: Page, props: object = {}) {
    await open(page, files, 'war-geo-map', { regions: REGIONS, ...props });
    await expect(page.locator('war-geo-map .toolbar')).toBeVisible();
  }

  test('zooms without scrolling the page', async ({ page }) => {
    await mount(page);
    await turn(page, DRAWING, -100);
    expect.soft(await zoom(page)).toBeGreaterThan(1);
    expect(await scrolled(page)).toBe(300);
  });

  test('leaves the page the wheel at the zoom limit', async ({ page }) => {
    await mount(page);
    await turn(page, DRAWING, 100);
    expect(await zoom(page)).toBe(1);
    expect(await scrolled(page)).toBeGreaterThan(300);
  });

  test('leaves the page the wheel with noWheelZoom', async ({ page }) => {
    await mount(page, { noWheelZoom: true });
    await turn(page, DRAWING, -100);
    expect(await zoom(page)).toBe(1);
    expect(await scrolled(page)).toBeLessThan(300);
  });
});

test.describe('war-color-picker wheel', () => {
  let files: Map<string, string>;
  test.beforeAll(async () => {
    files = await loadApp('color-picker/full');
  });
  const SLIDER = 'war-color-picker [role="slider"]';
  const colour = (page: Page) =>
    page.locator(SLIDER).first().getAttribute('aria-valuetext');
  const BLUE = 'Saturation 67%, brightness 60%';
  async function mount(page: Page, props: object) {
    await open(page, files, 'war-color-picker', props);
    await expect(
      page.locator('war-color-picker style[data-pointer]'),
    ).toBeAttached();
    await expect(page.locator(SLIDER).first()).toBeVisible();
  }

  test('changes the colour without scrolling the page', async ({ page }) => {
    await mount(page, {
      defaultValue: '#336699',
      wheelAdjust: true,
      wheelStep: 5,
    });
    await turn(page, SLIDER, -100);
    expect.soft(await colour(page)).toBe('Saturation 67%, brightness 65%');
    expect(await scrolled(page)).toBe(300);
  });

  test('takes one step per notch after it was moved', async ({ page }) => {
    await mount(page, {
      defaultValue: '#336699',
      wheelAdjust: true,
      wheelStep: 5,
    });
    await page.evaluate(async () => {
      const picker = document.querySelector('war-color-picker')!;
      const next = picker.nextSibling;
      picker.remove();
      document.body.insertBefore(picker, next);
      picker.requestUpdate();
      await picker.updateComplete;
      scrollTo(0, 300);
    });
    await turn(page, SLIDER, -100);
    expect(await colour(page)).toBe('Saturation 67%, brightness 65%');
  });

  test('leaves the page the wheel at the limit', async ({ page }) => {
    await mount(page, { defaultValue: '#ffffff', wheelAdjust: true });
    await turn(page, SLIDER, -100);
    expect(await colour(page)).toBe('Saturation 0%, brightness 100%');
    expect(await scrolled(page)).toBeLessThan(300);
  });

  test('leaves the page the wheel while it is off', async ({ page }) => {
    await mount(page, { defaultValue: '#336699' });
    await turn(page, SLIDER, -100);
    expect(await colour(page)).toBe(BLUE);
    expect(await scrolled(page)).toBeLessThan(300);
  });
});
