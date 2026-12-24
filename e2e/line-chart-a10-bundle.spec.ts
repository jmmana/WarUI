/** Zoom (LINE-A10) in a browser, in production bundles. */
import { expect, test, type Page } from '@playwright/test';
import { BUNDLERS, openLineChart } from './fixtures/bundled-line-chart.js';

const data = Array.from({ length: 101 }, (_, i) => ({
  category: `c${i}`,
  value: i % 2 ? 80 : 20,
}));

/** Mounts a 600 px chart under a tall page, so that the page can scroll. */
async function mount(page: Page, props: object) {
  await page.evaluate((options) => {
    const chart = document.createElement('war-line-chart');
    Object.assign(chart, {
      label: 'Sales',
      width: 600,
      animation: false,
      ...options,
    });
    const filler = document.createElement('div');
    filler.style.height = '3000px';
    document.body.replaceChildren(chart, filler);
  }, props);
  await expect(page.locator('war-line-chart path.line')).toBeAttached();
}

const state = (page: Page) =>
  page.evaluate(() => {
    const chart = document.querySelector('war-line-chart')!;
    const root = chart.shadowRoot!;
    const { plotBox } = chart as unknown as {
      plotBox: { left: number; top: number; width: number; height: number };
    };
    const box = root.querySelector('svg[part="svg"]')!.getBoundingClientRect();
    return {
      labels: [...root.querySelectorAll('.axis-x text')].map(
        (t) => t.textContent,
      ),
      clip: root.querySelector('g.series')?.getAttribute('clip-path') ?? null,
      plot: { ...plotBox, x: box.left, y: box.top },
    };
  });

/** A wheel event on the plot; true when the chart took it. */
const turn = (page: Page, deltaY: number) =>
  page.evaluate((delta) => {
    const root = document.querySelector('war-line-chart')!.shadowRoot!;
    const svg = root.querySelector('svg[part="svg"]')!;
    const box = svg.getBoundingClientRect();
    const event = new WheelEvent('wheel', {
      bubbles: true,
      cancelable: true,
      // As a real wheel event, so that it leaves the shadow root.
      composed: true,
      deltaY: delta,
      clientX: box.left + box.width / 2,
      clientY: box.top + box.height / 2,
    });
    svg.dispatchEvent(event);
    return event.defaultPrevented;
  }, deltaY);

for (const [bundler, load] of BUNDLERS) {
  test.describe(`${bundler} bundle`, () => {
    let files: Map<string, string>;
    test.beforeAll(async () => {
      files = await load();
    });

    test('LINE-A10-F01/F03 zooms and resets, with code loaded on demand', async ({
      page,
      browserName,
    }) => {
      const loaded: string[] = [];
      page.on('request', (request) =>
        loaded.push(request.url().split('/bundled-app/')[1]!),
      );
      const errors = await openLineChart(page, files);
      const hasZoomCode = () =>
        loaded.some((name) => files.get(name)?.includes('zoom-reset'));
      await mount(page, { data });
      expect(hasZoomCode()).toBe(false);
      await mount(page, { data, zoom: {} });
      await expect.poll(hasZoomCode).toBe(true);
      const button = page.getByRole('button', { name: 'Reset zoom' });
      await expect(button).toBeHidden();
      // Scrolling out with everything shown is the page's.
      await expect.poll(() => turn(page, 100)).toBe(false);
      await expect.poll(() => turn(page, -100)).toBe(true);
      await expect(button).toBeVisible();
      const zoomed = await state(page);
      expect(zoomed.clip).toMatch(/zoom/);
      expect(zoomed.labels).not.toContain('c0');
      // Headless WebKit here delivers no mouse events.
      if (browserName === 'webkit') await button.press('Enter');
      else await button.click();
      await expect(button).toBeFocused();
      await expect.poll(async () => (await state(page)).clip).toBeNull();
      expect((await state(page)).labels).toContain('c0');
      await expect(page.locator('war-line-chart .zoom-live')).toHaveText(
        'Showing full range',
      );
      expect(errors).toEqual([]);
    });

    test('LINE-A10-F01 the real wheel does not scroll the page while zooming', async ({
      page,
    }) => {
      await openLineChart(page, files);
      // Zooming out of this window: the page could scroll down instead.
      await mount(page, { data, zoom: {}, viewport: { x: [40, 60] } });
      // The zoom listens once its code has arrived, which also brings the button.
      await expect(
        page.locator('war-line-chart button.zoom-reset'),
      ).toBeAttached();
      // The drawing has to be on screen before the pointer can hit it.
      await page.evaluate(
        () =>
          new Promise((done) =>
            requestAnimationFrame(() => requestAnimationFrame(done)),
          ),
      );
      await page.evaluate(() => {
        const seen: unknown[] = [];
        Object.assign(window, { seen });
        window.addEventListener('wheel', (event) =>
          seen.push([
            event.deltaY,
            event.defaultPrevented,
            (event.composedPath()[0] as Element).tagName,
          ]),
        );
      });
      const { plot } = await state(page);
      await page.mouse.move(
        plot.x + plot.left + plot.width / 2,
        plot.y + plot.top + plot.height / 2,
      );
      await page.mouse.wheel(0, 100);
      const seen = () => page.evaluate('JSON.stringify(window.seen)');
      await expect.poll(seen).not.toBe('[]');
      // Taken by the chart, so the page stays where it was.
      expect(await seen()).toContain('[100,true,');
      const from = () =>
        page.evaluate(
          () => document.querySelector('war-line-chart')!.viewport!.x![0],
        );
      await expect.poll(from).toBeLessThan(40);
      expect(await page.evaluate(() => scrollY)).toBe(0);
      // With the zoom off, the same wheel scrolls the page.
      await page.evaluate(() => {
        document.querySelector('war-line-chart')!.zoom = { enabled: false };
      });
      await page.mouse.wheel(0, 100);
      await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
    });

    test('LINE-A10-F07/F08 zooms and pans with real keys up to a limit', async ({
      page,
    }) => {
      const errors = await openLineChart(page, files);
      await mount(page, {
        data,
        zoom: { minRange: 16 },
        viewport: { x: [39.5, 59.5] },
      });
      const plot = page.locator('war-line-chart svg[part="svg"]');
      // The keys work once the zoom code has arrived and described them.
      await expect(plot).toHaveAttribute('role', 'application');
      await plot.focus();
      const span = () =>
        page.evaluate(() => {
          const [from, to] = document.querySelector('war-line-chart')!.viewport!
            .x as [number, number];
          const round = (value: number) => Math.round(value * 1e6) / 1e6;
          return [round(from), round(to - from)];
        });
      await page.keyboard.press('Shift+ArrowRight');
      expect(await span()).toEqual([41.5, 20]);
      await page.keyboard.press('+');
      await page.keyboard.press('+');
      expect((await span())[1]).toBe(16);
      await expect(page.locator('war-line-chart .zoom-live')).toContainText(
        'Maximum zoom reached',
      );
      await page.keyboard.press('0');
      await expect.poll(span).toEqual([39.5, 20]);
      expect(await page.evaluate(() => scrollY)).toBe(0);
      expect(errors).toEqual([]);
    });

    test('LINE-A10-F02/F04 pans and draws a box with a real mouse', async ({
      page,
    }) => {
      const errors = await openLineChart(page, files);
      await mount(page, {
        data,
        zoom: { pan: {}, box: {} },
        viewport: { x: [39.5, 59.5] },
      });
      await expect(page.locator('war-line-chart svg[part="svg"]')).toHaveCSS(
        'cursor',
        'grab',
      );
      const { plot } = await state(page);
      const at = (share: number) =>
        [
          plot.x + plot.left + share * plot.width,
          plot.y + plot.top + plot.height / 2,
        ] as const;
      const span = () =>
        page.evaluate(() => {
          const [from, to] = document.querySelector('war-line-chart')!.viewport!
            .x as [number, number];
          return [Math.round(from), Math.round(to - from)];
        });
      await page.mouse.move(...at(0.75));
      await page.mouse.down();
      await page.mouse.move(...at(0.5), { steps: 5 });
      await page.mouse.up();
      await expect.poll(span).toEqual([45, 20]);
      await page.keyboard.down('Shift');
      await page.mouse.move(...at(0.25));
      await page.mouse.down();
      await page.mouse.move(...at(0.75), { steps: 5 });
      await expect(page.locator('war-line-chart .zoom-box')).toBeVisible();
      await page.mouse.up();
      await page.keyboard.up('Shift');
      await expect.poll(span).toEqual([50, 10]);
      await expect(page.locator('war-line-chart .zoom-box')).toHaveCount(0);
      expect(await page.evaluate(() => String(getSelection()))).toBe('');
      expect(errors).toEqual([]);
    });

    test('LINE-A10-F02 keeps a press made before the zoom code arrives', async ({
      page,
    }) => {
      await openLineChart(page, files);
      let release = () => {};
      const held = new Promise<void>((done) => (release = done));
      await page.route('**/bundled-app/**', async (route) => {
        const name = route.request().url().split('/bundled-app/')[1]!;
        if (files.get(name)?.includes('zoom-reset')) await held;
        await route.fallback();
      });
      await page.evaluate((records) => {
        const chart = document.createElement('war-line-chart');
        Object.assign(chart, {
          label: 'Sales',
          width: 600,
          animation: false,
          data: records,
          zoom: { pan: {} },
          viewport: { x: [39.5, 59.5] },
        });
        document.body.replaceChildren(chart);
      }, data);
      const box = (await page
        .locator('war-line-chart svg[part="svg"]')
        .boundingBox())!;
      const y = box.y + box.height / 2;
      await page.mouse.move(box.x + 450, y);
      await page.mouse.down();
      release();
      await expect(
        page.locator('war-line-chart button.zoom-reset'),
      ).toBeAttached();
      await page.mouse.move(box.x + 400, y, { steps: 2 });
      await page.mouse.move(box.x + 200, y, { steps: 5 });
      await page.mouse.up();
      await expect
        .poll(() =>
          page.evaluate(
            () => document.querySelector('war-line-chart')!.viewport!.x![0],
          ),
        )
        .toBeGreaterThan(40);
    });

    test('LINE-A10-F01 cuts canvas lines at the sides of the plot', async ({
      page,
    }) => {
      await openLineChart(page, files);
      await mount(page, {
        data,
        renderer: 'canvas',
        markers: { visible: false },
        viewport: { x: [40.25, 60.75] },
      });
      const painted = () =>
        page.evaluate(() => {
          const chart = document.querySelector('war-line-chart')!;
          const canvas = chart.shadowRoot!.querySelector('canvas')!;
          const { plotBox } = chart as unknown as {
            plotBox: { left: number; width: number };
          };
          const ratio = canvas.width / canvas.getBoundingClientRect().width;
          const count = (from: number, to: number) => {
            const width = Math.max(1, Math.floor((to - from) * ratio));
            const pixels = canvas
              .getContext('2d')!
              .getImageData(from * ratio, 0, width, canvas.height).data;
            return pixels.filter((v, i) => i % 4 === 3 && v > 0).length;
          };
          const end = plotBox.left + plotBox.width;
          return {
            inside: count(plotBox.left, end),
            left: count(0, plotBox.left - 8),
          };
        });
      await expect
        .poll(async () => (await painted()).inside)
        .toBeGreaterThan(0);
      await expect.poll(async () => (await painted()).left).toBe(0);
    });
  });
}
