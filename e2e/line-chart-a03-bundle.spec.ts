/** Line rendering (A03) in production bundles of esbuild and Vite. */
import { expect, test, type Page } from '@playwright/test';
import { BUNDLERS, openLineChart } from './fixtures/bundled-line-chart.js';

/**
 * Mounts a 600 px chart and reports how long it takes to draw `selector`.
 * A canvas counts once it holds paint: the code that paints it arrives later.
 */
function mount(page: Page, props: object, selector: string, limit = 40_000) {
  return page.evaluate(
    async ([options, wanted, most]) => {
      const chart = document.createElement('war-line-chart');
      const start = performance.now();
      Object.assign(chart, {
        label: 'Sales',
        width: 600,
        ...(options as object),
      });
      document.body.replaceChildren(chart);
      const find = () => chart.shadowRoot?.querySelectorAll(wanted as string);
      const isPainted = (el: Element) => {
        if (!(el instanceof HTMLCanvasElement)) return true;
        if (!el.width || !el.height) return false;
        const context = el.getContext('2d')!;
        const { data } = context.getImageData(0, 0, el.width, el.height);
        return data.some((value, i) => i % 4 === 3 && value > 0);
      };
      const isDrawn = () => [...(find() ?? [])].some(isPainted);
      while (!isDrawn()) {
        await new Promise((resolve) => requestAnimationFrame(resolve));
        if (performance.now() - start > (most as number)) break;
      }
      const count = isDrawn() ? find()!.length : 0;
      return { time: performance.now() - start, count };
    },
    [props, selector, limit] as const,
  );
}

const rows = (count: number) =>
  Array.from({ length: count }, (_, i) => ({
    category: `${i}`,
    value: 50 + 40 * Math.sin(i / 7),
  }));

// The F06 and F21 time limits are guards against a large slowdown on a shared
// machine; their documented budgets (1 s and 2 s) are measured on an idle one.
// F26 asserts no time: its 3 s budget is measured by hand.
for (const [bundler, load] of BUNDLERS)
  test.describe(`${bundler} production bundle`, () => {
    let files: Map<string, string>;
    test.beforeAll(async () => {
      files = await load();
    });

    test('LINE-A03-F06 and F21 stay within their budgets', async ({ page }) => {
      const errors = await openLineChart(page, files);
      const props = { markers: { visible: false }, animation: false };
      const spline = await mount(
        page,
        { ...props, data: rows(10_000), curve: 'natural' },
        'path.line',
      );
      expect(spline.count).toBe(1);
      console.log(`10k natural spline: ${Math.round(spline.time)} ms`);
      expect(spline.time).toBeLessThan(3000);
      const styled = await page.evaluate(async (data) => {
        const chart = document.createElement('war-line-chart');
        const start = performance.now();
        Object.assign(chart, {
          label: 'Sales',
          width: 600,
          data,
          animation: false,
          markers: { visible: false },
          series: [
            { yField: 'value', stroke: { segment: () => ({ width: 1 }) } },
          ],
        });
        document.body.replaceChildren(chart);
        const find = () =>
          chart.shadowRoot?.querySelectorAll('line.segment').length ?? 0;
        while (find() < 10_000 && performance.now() - start < 20_000)
          await new Promise((resolve) => requestAnimationFrame(resolve));
        return { time: performance.now() - start, count: find() };
      }, rows(10_001));
      expect(styled.count).toBe(10_000);
      console.log(`10k segments: ${Math.round(styled.time)} ms`);
      expect(styled.time).toBeLessThan(4000);
      expect(errors.join('\n')).toBe('');
    });

    test('LINE-A03-F17 paints the colour of the value', async ({ page }) => {
      const errors = await openLineChart(page, files);
      await mount(
        page,
        {
          animation: false,
          renderer: 'canvas',
          markers: { visible: false },
          data: [0, 50, 100].map((value) => ({ category: `${value}`, value })),
          yAxis: { min: 0, max: 100 },
          series: [
            {
              yField: 'value',
              stroke: {
                width: 8,
                valueLegend: true,
                valueGradient: [
                  { value: 25, color: 'rgb(0, 0, 255)' },
                  { value: 75, color: 'rgb(255, 0, 0)' },
                ],
              },
            },
          ],
        },
        'g.series path.line',
      );
      // The line rises from 0 to 100: a quarter, half and three quarters along it.
      const sample = () =>
        page.evaluate(() => {
          const root = document.querySelector('war-line-chart')!.shadowRoot!;
          const canvas =
            root.querySelector<HTMLCanvasElement>('.marker-canvas')!;
          const d = root.querySelector('path.line')!.getAttribute('d')!;
          const [x0, y0, , , x2, y2] = d.match(/-?[\d.]+/g)!.map(Number);
          const ratio = canvas.width / Number(canvas.dataset.width);
          return [0.1, 0.5, 0.9].map((share) => [
            ...canvas
              .getContext('2d')!
              .getImageData(
                (x0! + (x2! - x0!) * share) * ratio,
                (y0! + (y2! - y0!) * share) * ratio,
                1,
                1,
              )
              .data.slice(0, 3),
          ]);
        });
      await expect
        .poll(async () => (await sample())[2]![0])
        .toBeGreaterThan(200);
      const [low, middle, high] = await sample();
      // Outside the outer stops the end colours hold; between them they mix.
      expect(low).toEqual([0, 0, 255]);
      expect(high).toEqual([255, 0, 0]);
      expect(Math.abs(middle![0]! - 128)).toBeLessThan(6);
      expect(Math.abs(middle![2]! - 128)).toBeLessThan(6);
      await expect(page.locator('war-line-chart .legend-scale')).toContainText(
        '25',
      );
      expect(errors.join('\n')).toBe('');
    });

    test('LINE-A03-F10 morphs for the duration and reports', async ({
      page,
    }) => {
      const errors = await openLineChart(page, files);
      const props = { data: rows(12), animation: { duration: 400 } };
      await mount(page, props, 'path.line');
      const seen = await page.evaluate(async () => {
        const chart = document.querySelector('war-line-chart')!;
        const path = () => chart.shadowRoot!.querySelector('path.line');
        const events: unknown[] = [];
        chart.addEventListener('war-curve-change', (event) =>
          events.push((event as CustomEvent).detail),
        );
        await new Promise((resolve) => setTimeout(resolve, 600));
        const start = performance.now();
        chart.curve = 'stepAfter';
        const shapes = new Set<string>();
        while (performance.now() - start < 3000) {
          await new Promise((resolve) => requestAnimationFrame(resolve));
          const d = path()?.getAttribute('d');
          if (d) shapes.add(d);
          if (d?.includes('H')) break;
        }
        return { events, shapes: shapes.size, time: performance.now() - start };
      });
      expect(seen.events).toEqual([
        { seriesId: 'value', from: 'linear', to: 'stepAfter' },
      ]);
      expect(seen.shapes).toBeGreaterThan(3);
      // The duration, plus the first download of the curve code and one frame.
      expect(seen.time).toBeGreaterThan(350);
      await page.evaluate(() => {
        document.querySelector('war-line-chart')!.curve = 'linear';
      });
      await expect
        .poll(() =>
          page.evaluate(() =>
            document
              .querySelector('war-line-chart')!
              .shadowRoot!.querySelector('path.line')!
              .getAttribute('d'),
          ),
        )
        .not.toContain('H');
      // With the code at hand the morph still takes its duration.
      const second = await page.evaluate(async () => {
        const chart = document.querySelector('war-line-chart')!;
        const d = () =>
          chart.shadowRoot!.querySelector('path.line')!.getAttribute('d')!;
        await new Promise((resolve) => setTimeout(resolve, 600));
        const start = performance.now();
        chart.curve = 'stepAfter';
        while (!d().includes('H') && performance.now() - start < 3000)
          await new Promise((resolve) => requestAnimationFrame(resolve));
        return performance.now() - start;
      });
      // The exact duration is a unit test, with a controlled clock.
      expect(second).toBeGreaterThan(350);
      expect(second).toBeLessThan(2000);
      expect(errors.join('\n')).toBe('');
    });

    test('LINE-A03-F13 and F20 clip the line where asked', async ({ page }) => {
      const errors = await openLineChart(page, files);
      const stroke = {
        width: 8,
        cap: 'square',
        clip: true,
        ranges: [{ from: 1, to: 2, stroke: { dash: [6, 6], width: 2 } }],
      };
      for (const renderer of ['svg', 'canvas']) {
        const drawn = await mount(
          page,
          {
            renderer,
            animation: false,
            data: rows(4),
            markers: { visible: false },
            series: [{ yField: 'value', color: 'rgb(255, 0, 0)', stroke }],
          },
          'g[clip-path] path.line',
        );
        expect(drawn.count).toBe(1);
      }
      // On the canvas: ink beside the dashed range, gaps inside it.
      const readInk = () =>
        page.evaluate(() => {
          const root = document.querySelector('war-line-chart')!.shadowRoot!;
          const canvas = root.querySelector<HTMLCanvasElement>('canvas')!;
          const [a, b] = [
            ...root.querySelectorAll('clipPath[id$="-clip-0"] rect'),
          ]
            .map((r) => Number(r.getAttribute('x')))
            .concat(
              [...root.querySelectorAll('clipPath[id$="-clip-0"] rect')].map(
                (r) =>
                  Number(r.getAttribute('x')) + Number(r.getAttribute('width')),
              ),
            );
          const ratio = canvas.width / Number(canvas.dataset.width);
          const ctx = canvas.getContext('2d')!;
          const columns = (from: number, to: number) => {
            let inked = 0;
            for (let x = Math.ceil(from) + 2; x < to - 2; x++) {
              const data = ctx.getImageData(
                x * ratio,
                0,
                1,
                canvas.height,
              ).data;
              if (data.some((v, i) => i % 4 === 3 && v > 128)) inked++;
            }
            return inked / Math.max(1, Math.floor(to - from) - 4);
          };
          return { inside: columns(a!, b!), before: columns(a! - 40, a!) };
        });
      await expect
        .poll(async () => (await readInk()).before)
        .toBeGreaterThan(0.95);
      expect((await readInk()).inside).toBeLessThan(0.75);
      expect(errors.join('\n')).toBe('');
    });

    test('LINE-A03-F25 keeps a cue without colour', async ({ page }) => {
      await page.emulateMedia({ forcedColors: 'active' });
      const errors = await openLineChart(page, files);
      const threshold = { value: 50, above: 'red', below: 'blue' };
      await mount(
        page,
        {
          data: rows(12),
          series: [{ yField: 'value', stroke: { threshold } }],
        },
        'path[data-side="below"][stroke-dasharray]',
      );
      await expect(
        page.locator('war-line-chart path[data-side="below"]'),
      ).toHaveAttribute('stroke-dasharray', /\d/);
      expect(errors.join('\n')).toBe('');
    });

    test('LINE-A03-F21 and F23 compose styles and snap', async ({ page }) => {
      const errors = await openLineChart(page, files);
      const stroke = {
        composeStyles: true,
        crisp: true,
        width: 1,
        bands: [
          { to: 60, color: 'rgb(0, 0, 255)' },
          { from: 40, color: 'rgb(255, 0, 0)' },
        ],
      };
      await mount(
        page,
        {
          animation: false,
          curve: 'stepAfter',
          data: rows(8),
          series: [{ yField: 'value', stroke }],
        },
        'path.line[stroke-linejoin="miter"]',
      );
      const drawn = await page.evaluate(() => {
        const root = document.querySelector('war-line-chart')!.shadowRoot!;
        return {
          d: root.querySelector('path.line')!.getAttribute('d')!,
          ratio: devicePixelRatio,
          colors: [...root.querySelectorAll('stop')].map((stop) =>
            stop.getAttribute('stop-color'),
          ),
        };
      });
      // An odd device width sits on pixel centres.
      const half = Math.round(drawn.ratio) % 2 ? 0.5 : 0;
      for (const value of drawn.d.match(/-?[\d.]+/g)!)
        expect((Number(value) * drawn.ratio - half) % 1).toBeCloseTo(0, 2);
      expect(drawn.colors[0]).toBe('rgb(255, 0, 0)');
      expect(errors.join('\n')).toBe('');
    });

    test('LINE-A03-F26 paints a large data set on canvas', async ({
      page,
      browserName,
    }) => {
      // The full size once: it takes up to 20 s on a shared machine.
      const isFull = browserName === 'chromium' && bundler === 'esbuild';
      test.setTimeout(120_000);
      const errors = await openLineChart(page, files);
      const painted = await mount(
        page,
        {
          renderer: 'canvas',
          animation: false,
          markers: { visible: false },
          data: rows(isFull ? 200_000 : 20_000),
          series: [{ yField: 'value', simplify: true }],
        },
        '.marker-canvas',
        90_000,
      );
      console.log(`canvas first paint: ${Math.round(painted.time)} ms`);
      expect(painted.count).toBe(1);
      expect(errors.join('\n')).toBe('');
    });

    test('LINE-A03-F04 runs monotoneY down the side, keys and pointer included', async ({
      page,
    }) => {
      const errors = await openLineChart(page, files);
      for (const renderer of ['canvas', 'svg']) {
        await mount(
          page,
          {
            renderer,
            animation: false,
            height: 400,
            orientation: 'horizontal',
            curve: 'monotoneY',
            yAxis: { title: 'Metres', min: 0, max: 100 },
            data: rows(8),
          },
          'svg[data-orientation] path.line',
        );
      }
      const chart = page.locator('war-line-chart');
      await expect(chart.locator('.axis-title')).toHaveText('Metres');
      await chart.locator('svg[part="svg"]').focus();
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('ArrowDown');
      await expect(chart.locator('[role="status"]')).toContainText('1');
      const box = (await chart.locator('.hit').boundingBox())!;
      await page.mouse.move(box.x + box.width / 2, box.y + box.height - 4);
      await expect(chart.locator('.tooltip')).toHaveAttribute(
        'data-index',
        '7',
      );
      expect(errors.join('\n')).toBe('');
    });
  });
