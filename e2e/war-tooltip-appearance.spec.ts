import { expect, test, type Page } from '@playwright/test';

async function mount(page: Page, markup: string) {
  await page.goto('/e2e/fixtures/war-element.html');
  await page.evaluate(async (html) => {
    await customElements.whenDefined('war-tooltip');
    document.body.innerHTML = html;
  }, markup);
}

test('fixed and brand tooltip variants keep contrast and an opaque text layer', async ({
  page,
}) => {
  await mount(
    page,
    '<war-tooltip variant="light" content="Filing instructions" open><button>Filing</button></war-tooltip>',
  );
  const surface = page.getByRole('tooltip');
  await expect(surface).toBeVisible();
  const contrast = () =>
    surface.evaluate((node) => {
      const style = getComputedStyle(node);
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 1;
      const context = canvas.getContext('2d')!;
      const luminance = (color: string) => {
        context.clearRect(0, 0, 1, 1);
        context.fillStyle = color;
        context.fillRect(0, 0, 1, 1);
        const rgb = Array.from(context.getImageData(0, 0, 1, 1).data)
          .slice(0, 3)
          .map((channel) => {
            const component = channel / 255;
            return component <= 0.04045
              ? component / 12.92
              : ((component + 0.055) / 1.055) ** 2.4;
          });
        return 0.2126 * rgb[0]! + 0.7152 * rgb[1]! + 0.0722 * rgb[2]!;
      };
      const foreground = luminance(style.color);
      const background = luminance(style.backgroundColor);
      return (
        (Math.max(foreground, background) + 0.05) /
        (Math.min(foreground, background) + 0.05)
      );
    });
  for (const variant of ['light', 'dark', 'brand']) {
    await page
      .locator('war-tooltip')
      .evaluate(
        (element, value) => element.setAttribute('variant', value),
        variant,
      );
    await expect(surface).toHaveAttribute('data-variant', variant);
    expect(await contrast()).toBeGreaterThanOrEqual(4.5);
  }
  await page.locator('war-tooltip').evaluate((element) => {
    element.setAttribute('blur', '8');
    element.setAttribute('opacity', '0.94');
  });
  await expect(surface).toHaveCSS('opacity', '1');
});

test('print hides the floating tooltip and exposes the script-free authored list', async ({
  browser,
  page,
}) => {
  const markup =
    '<war-tooltip print="static" content="Choose shipping" open><button>Delivery</button><ul slot="print"><li>Delivery: choose pickup or shipping.</li></ul></war-tooltip>';
  await mount(page, markup);
  const hint = page.getByText('Delivery: choose pickup or shipping.');
  await expect(page.getByRole('tooltip')).toBeVisible();
  await expect(hint).toBeHidden();
  await page.emulateMedia({ media: 'print' });
  await expect(page.getByRole('tooltip')).toBeHidden();
  await expect(hint).toBeVisible();
  const noScript = await browser.newContext({ javaScriptEnabled: false });
  try {
    const fallback = await noScript.newPage();
    await fallback.goto('data:text/html,' + encodeURIComponent(markup));
    await expect(
      fallback.getByText('Delivery: choose pickup or shipping.'),
    ).toBeVisible();
  } finally {
    await noScript.close();
  }
});

test('the placeholder reserve persists and remains visible for its minimum duration', async ({
  page,
}) => {
  await page.clock.install({ time: 10_000 });
  await page.clock.pauseAt(60_000);
  await mount(
    page,
    '<war-tooltip skeleton skeleton-min-duration="200" loading content="Loaded report" open><button>Report</button></war-tooltip>',
  );
  const surface = page.getByRole('tooltip');
  const skeleton = page.locator('war-tooltip [part=skeleton]');
  await expect(skeleton).toBeVisible();
  await expect(surface.getByRole('status')).toHaveText('Loading…');
  await page
    .locator('war-tooltip')
    .evaluate((tooltip) => tooltip.removeAttribute('loading'));
  await expect(skeleton).toBeVisible();
  await page.clock.runFor(199);
  await expect(skeleton).toBeVisible();
  await page.clock.runFor(1);
  await expect(skeleton).toBeHidden();
  await expect(surface).toHaveAttribute('data-skeleton-enabled', '');
  await expect(surface).toContainText('Loaded report');
});
