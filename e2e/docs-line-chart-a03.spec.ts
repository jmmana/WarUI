/** The line rendering (A03) docs demos, used as a reader would. */
import { expect, test, type Page } from '@playwright/test';
import { watchPageErrors } from './fixtures/watch-page-errors.js';

test.use({ baseURL: 'http://127.0.0.1:4321' });

for (const id of ['LINE-A03-F06', 'LINE-A03-F22'])
  test(`${id} shows the overshoot badge`, async ({ page }) => {
    const errors = watchPageErrors(page);
    await page.goto(`/components/line-chart/${id}/`);
    await expect(page.getByText(/Overshoot: the curve goes/)).toBeVisible();
    if (id === 'LINE-A03-F22') {
      await page.getByRole('button', { name: 'Clamp on' }).click();
      await expect(page.getByText(/Overshoot: the curve goes/)).toHaveCount(0);
      await page.getByRole('button', { name: 'Clamp off' }).click();
      await expect(page.getByText(/Overshoot: the curve goes/)).toBeVisible();
    }
    expect(errors).toEqual([]);
  });

test('LINE-A03-F17 shows the colour scale', async ({ page }) => {
  const errors = watchPageErrors(page);
  await page.goto('/components/line-chart/LINE-A03-F17/');
  await expect(page.locator('war-line-chart .legend-scale')).toContainText(
    '130,000',
  );
  expect(errors).toEqual([]);
});

/** The share of pixels that differ between two screenshots of the same size. */
function measureDifference(page: Page, first: Buffer, second: Buffer) {
  return page.evaluate(
    async (images) => {
      const [a, b] = await Promise.all(
        images.map(async (data) => {
          const image = new Image();
          image.src = `data:image/png;base64,${data}`;
          await image.decode();
          const canvas = document.createElement('canvas');
          canvas.width = image.width;
          canvas.height = image.height;
          const context = canvas.getContext('2d')!;
          context.drawImage(image, 0, 0);
          return context.getImageData(0, 0, image.width, image.height).data;
        }),
      );
      if (a!.length !== b!.length) return 1;
      let differing = 0;
      for (let i = 0; i < a!.length; i += 4)
        if ([0, 1, 2].some((c) => Math.abs(a![i + c]! - b![i + c]!) > 64))
          differing++;
      return differing / (a!.length / 4);
    },
    [first.toString('base64'), second.toString('base64')],
  );
}

const PARITY = Array.from(
  { length: 25 },
  (_, i) => `LINE-A03-F${String(i + 1).padStart(2, '0')}`,
);

for (const id of PARITY)
  test(`LINE-A03-F26 ${id} looks the same in SVG and canvas`, async ({
    page,
  }) => {
    const errors = watchPageErrors(page);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(`/components/line-chart/${id}/`);
    const chart = page.locator('war-line-chart').first();
    await expect(
      chart.locator('path.line, line.segment').first(),
    ).toBeAttached();
    const shoot = async (renderer: 'svg' | 'canvas') => {
      await chart.evaluate(async (node, kind) => {
        const element = node as HTMLElement & {
          renderer: string;
          animation: boolean;
          updateComplete: Promise<unknown>;
        };
        element.animation = false;
        element.renderer = kind;
        await element.updateComplete;
        await new Promise((resolve) => setTimeout(resolve, 100));
      }, renderer);
      return chart.locator('.frame').screenshot({ animations: 'disabled' });
    };
    const drawn = await shoot('svg');
    const painted = await shoot('canvas');
    expect(await measureDifference(page, drawn, painted)).toBeLessThan(0.01);
    expect(errors).toEqual([]);
  });
