/** Line rendering (A03) in production bundles of esbuild and Vite. */
import { expect, test, type Page } from '@playwright/test';
import { BUNDLERS, openLineChart } from './fixtures/bundled-line-chart.js';

/** Mounts a 600 px chart and reports how long it takes to draw `selector`. */
function mount(page: Page, props: object, selector: string) {
  return page.evaluate(
    async ([options, wanted]) => {
      const chart = document.createElement('war-line-chart');
      const start = performance.now();
      Object.assign(chart, {
        label: 'Sales',
        width: 600,
        ...(options as object),
      });
      document.body.replaceChildren(chart);
      const find = () => chart.shadowRoot?.querySelectorAll(wanted as string);
      while (!find()?.length) {
        await new Promise((resolve) => requestAnimationFrame(resolve));
        if (performance.now() - start > 20_000) break;
      }
      return { time: performance.now() - start, count: find()?.length ?? 0 };
    },
    [props, selector] as const,
  );
}

const rows = (count: number) =>
  Array.from({ length: count }, (_, i) => ({
    category: `${i}`,
    value: 50 + 40 * Math.sin(i / 7),
  }));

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
      expect(spline.time).toBeLessThan(1000);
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
      expect(styled.time).toBeLessThan(2000);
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
                valueGradient: [
                  { value: 25, color: 'rgb(0, 0, 255)' },
                  { value: 75, color: 'rgb(255, 0, 0)' },
                ],
              },
            },
          ],
        },
        '.marker-canvas',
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
  });
