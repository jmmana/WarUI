/** Fills (LINE-A04) as a browser paints them, in production bundles. */
import { expect, test, type Page } from '@playwright/test';
import { BUNDLERS, openLineChart } from './fixtures/bundled-line-chart.js';

const GREEN = [0, 160, 0];
const FILL = 'rgb(0, 160, 0)';
const LINE = 'rgb(0, 0, 255)';
const WHITE = [255, 255, 255];
const flat = [40, 40, 40].map((value, i) => ({ category: `${i}`, value }));

/** Mounts a 400 px chart and waits for `selector`. */
async function mount(page: Page, props: object, selector: string) {
  await page.evaluate((options) => {
    const chart = document.createElement('war-line-chart');
    Object.assign(chart, {
      label: 'Sales',
      width: 400,
      animation: false,
      markers: { visible: false },
      yAxis: { min: 0, max: 100 },
      ...options,
    });
    document.body.replaceChildren(chart);
  }, props);
  await expect(
    page.locator(`war-line-chart ${selector}`).first(),
  ).toBeAttached();
}

/** Screen colours `across` the plot, at these values of 0 to 100. */
async function sample(page: Page, values: number[], across = 0.5) {
  const shot = await page.screenshot();
  return page.evaluate(
    async ([png, wanted, share]) => {
      const image = new Image();
      image.src = `data:image/png;base64,${png}`;
      await image.decode();
      const canvas = document.createElement('canvas');
      Object.assign(canvas, { width: image.width, height: image.height });
      const context = canvas.getContext('2d')!;
      context.drawImage(image, 0, 0);
      const ratio = image.width / window.innerWidth;
      const chart = document.querySelector('war-line-chart')!;
      const svg = chart.shadowRoot!.querySelector('svg[part="svg"]')!;
      const box = svg.getBoundingClientRect();
      const { plotBox } = chart as unknown as {
        plotBox: Record<'left' | 'top' | 'width' | 'height', number>;
      };
      return wanted.map((value) => {
        const x = box.left + plotBox.left + plotBox.width * share;
        const y = box.top + plotBox.top + plotBox.height * (1 - value / 100);
        const at = context.getImageData(x * ratio, y * ratio, 1, 1).data;
        return [...at].slice(0, 3);
      });
    },
    [shot.toString('base64'), values, across] as const,
  );
}

const solid = { color: FILL, opacity: 1 };
const series = (area: object) => [
  { yField: 'value', color: LINE, area, stroke: { width: 6 } },
];

for (const [bundler, load] of BUNDLERS)
  test.describe(`${bundler} production bundle`, () => {
    let files: Map<string, string>;
    test.beforeAll(async () => {
      files = await load();
    });

    test('LINE-A04-F01 and F19 layer the fill under or over the line', async ({
      page,
    }) => {
      const errors = await openLineChart(page, files);
      for (const renderer of ['svg', 'canvas'])
        for (const layer of ['below', 'above']) {
          await mount(
            page,
            { renderer, data: flat, series: series({ ...solid, layer }) },
            'path.area',
          );
          // 39 is inside the stroke, on the filled side of the line.
          const onLine = layer === 'below' ? [0, 0, 255] : GREEN;
          await expect
            .poll(() => sample(page, [39, 20, 70]), `${renderer} ${layer}`)
            .toEqual([onLine, GREEN, WHITE]);
        }
      expect(errors.join('\n')).toBe('');
    });

    test('LINE-A04-F05 and F07 paint gradients and patterns', async ({
      page,
    }) => {
      const errors = await openLineChart(page, files);
      const stops = [
        { offset: 0, color: 'rgb(255, 0, 0)' },
        { offset: 1, color: 'rgb(0, 0, 0)' },
      ];
      const gradient = { units: 'plot', stops };
      await mount(
        page,
        { data: flat, series: series({ gradient, opacity: 1 }) },
        'linearGradient',
      );
      const [high, low] = await sample(page, [35, 5]);
      expect(high![0]).toBeGreaterThan(low![0]! + 30);
      const pattern = { type: 'vertical', color: FILL, size: 16 };
      await mount(
        page,
        { data: flat, series: series({ pattern, opacity: 1 }) },
        'pattern',
      );
      const seen = new Set<string>();
      for (let i = 0; i < 16; i += 1)
        seen.add((await sample(page, [20], 0.5 + i / 370))[0]!.join());
      expect([...seen]).toContain(WHITE.join());
      // The stripe edges are antialiased: green wins over white in some column.
      expect([...seen].some((c) => /^\d{1,2},1\d\d,/.test(c))).toBe(true);
      expect(errors.join('\n')).toBe('');
    });

    test('LINE-A04-F08 and F14 fill a band and both signed regions', async ({
      page,
    }) => {
      const errors = await openLineChart(page, files);
      const data = flat.map((row) => ({ ...row, lo: 20, hi: 60 }));
      const band = { low: 'lo', high: 'hi', ...solid };
      await mount(
        page,
        { data, series: [{ yField: 'value', color: LINE, band }] },
        'path.band',
      );
      expect(await sample(page, [30, 10])).toEqual([GREEN, WHITE]);
      const crossing = [20, 80].map((a, i) => ({ category: `${i}`, a, b: 50 }));
      const signed = { above: FILL, below: 'rgb(200, 0, 0)' };
      const area = { between: 'b', signed, opacity: 1 };
      await mount(
        page,
        {
          data: crossing,
          series: [
            { id: 'a', yField: 'a', area },
            { id: 'b', yField: 'b' },
          ],
        },
        'path.signed',
      );
      // At 0.3 across, `a` is near 26 and under `b`; at 0.7 near 74 and over it.
      expect(await sample(page, [42], 0.3)).toEqual([[200, 0, 0]]);
      expect(await sample(page, [58], 0.7)).toEqual([GREEN]);
      expect(errors.join('\n')).toBe('');
    });

    test('LINE-A04-F18 and F19 dim the other fill over a canvas', async ({
      page,
    }) => {
      const errors = await openLineChart(page, files);
      const data = [0, 1, 2].map((i) => ({ category: `${i}`, a: 30, b: 80 }));
      const area = { ...solid, layer: 'above' };
      await mount(
        page,
        {
          renderer: 'canvas',
          emphasis: { dimOpacity: 0.3 },
          data,
          series: [
            { id: 'a', yField: 'a', area },
            { id: 'b', yField: 'b', color: LINE },
          ],
        },
        '.above-layer path.area',
      );
      // Focus emphasises as hover does, with no pointer.
      await page.locator('war-line-chart .legend-item').nth(1).focus();
      await expect(
        page.locator('war-line-chart .above-layer .fill-group.dimmed'),
      ).toHaveAttribute('data-fill', 'a');
      expect(errors.join('\n')).toBe('');
    });

    test('LINE-A04-F17 styles the tooltip when its code brings it', async ({
      page,
    }) => {
      const errors = await openLineChart(page, files);
      await mount(page, { data: flat, series: series(solid) }, 'path.area');
      await page.locator('war-line-chart svg[part="svg"]').focus();
      await page.keyboard.press('ArrowRight');
      const tooltip = page.locator('war-line-chart .tooltip');
      await expect(tooltip).toHaveCSS('position', 'absolute');
      await expect(tooltip).toHaveCSS('border-radius', '6px');
      expect(errors.join('\n')).toBe('');
    });

    test('LINE-A04-F17 styles the crosshair and focus ring with their code', async ({
      page,
      browserName,
    }) => {
      const errors = await openLineChart(page, files);
      await mount(page, { data: flat, series: series(solid) }, 'path.area');
      await page.locator('war-line-chart').evaluate((chart: HTMLElement) => {
        chart.style.setProperty('--war-linechart-axis-line', 'rgb(4, 5, 6)');
        chart.style.setProperty('--war-linechart-focus', 'rgb(1, 2, 3)');
      });
      await page.locator('war-line-chart svg[part="svg"]').focus();
      await page.keyboard.press('ArrowRight');
      const crosshair = page.locator('war-line-chart .crosshair');
      await expect(crosshair).toHaveCSS('stroke', 'rgb(4, 5, 6)');
      await expect(crosshair).toHaveCSS('stroke-dasharray', '3px, 3px');
      await expect(crosshair).toHaveCSS('pointer-events', 'none');
      const ring = page.locator('war-line-chart .focus-marker');
      await expect(ring).toHaveCSS('stroke', 'rgb(1, 2, 3)');
      await expect(ring).toHaveCSS('stroke-width', '2px');
      if (browserName === 'chromium') {
        // Forced colours paint every marker with the text colour.
        await page.emulateMedia({ forcedColors: 'active' });
        await expect(ring).not.toHaveCSS('stroke', 'rgb(1, 2, 3)');
        await expect(ring).toHaveCSS('stroke-width', '2px');
      }
      expect(errors.join('\n')).toBe('');
    });

    test('LINE-A04-F24 replaces colours with patterns', async ({ page }) => {
      const errors = await openLineChart(page, files);
      await mount(
        page,
        { a11y: { highContrast: true }, data: flat, series: series(solid) },
        'path.area[style*="forced"]',
      );
      const [colour] = await sample(page, [20]);
      expect(colour).not.toEqual(GREEN);
      expect(errors.join('\n')).toBe('');
    });

    test('LINE-A04-F25 draws 200,000 band points thinned', async ({ page }) => {
      const errors = await openLineChart(page, files);
      await page.evaluate(() => {
        const chart = document.createElement('war-line-chart');
        Object.assign(chart, {
          label: 'Latency',
          width: 600,
          animation: false,
          markers: { visible: false },
          data: Array.from({ length: 200_000 }, (_, i) => ({
            category: `${i}`,
            value: 50 + 40 * Math.sin(i / 7),
            lo: 40 * Math.sin(i / 7),
            hi: 100 + 40 * Math.sin(i / 7),
          })),
          series: [
            {
              yField: 'value',
              decimation: 'minmax',
              band: { low: 'lo', high: 'hi' },
            },
          ],
        });
        document.body.replaceChildren(chart);
      });
      await expect(page.locator('war-line-chart path.band')).toBeAttached();
      await expect(page.locator('war-line-chart tbody tr')).toHaveCount(500);
      expect(errors.join('\n')).toBe('');
    });
  });
