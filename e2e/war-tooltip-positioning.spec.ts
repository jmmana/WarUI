import { expect, test, type Page } from '@playwright/test';

async function openFixture(page: Page, markup: string) {
  await page.goto('/e2e/fixtures/war-element.html');
  await page.evaluate(async (body) => {
    await customElements.whenDefined('war-tooltip');
    document.body.innerHTML = body;
  }, markup);
}
test('tooltip placement honors responsive spacing, arrow and writing direction', async ({
  page,
}) => {
  await openFixture(
    page,
    '<war-tooltip id="tip" trigger="manual" placement="top-start" style="--war-tooltip-gap:16px" arrow arrow-size="12" open content="Short hint"><button dir="rtl" style="margin:130px;width:120px">Anchor</button></war-tooltip>',
  );
  const panel = page.getByRole('tooltip');
  await expect(panel).toHaveAttribute('data-placement', 'top-end');
  const anchor = (await page.getByRole('button').boundingBox())!,
    initial = (await panel.boundingBox())!;
  expect(anchor.y - (initial.y + initial.height)).toBeCloseTo(22, 0);
  await expect(panel.locator('[part=arrow]')).toHaveCSS('width', '12px');
  await page
    .locator('#tip')
    .evaluate((tip) => tip.setAttribute('placement', 'inline-end'));
  await expect(panel).toHaveAttribute('data-placement', 'left');
  await page.getByRole('button').evaluate((node) => {
    node.style.writingMode = 'vertical-rl';
  });
  await expect(panel).toHaveAttribute('data-placement', 'top');
  await page
    .locator('#tip')
    .evaluate((tip) => tip.setAttribute('placement', 'right'));
  await expect(panel).toHaveAttribute('data-placement', 'right');
});
test('tooltip respects independent scroll boundary and portaled width', async ({
  page,
}) => {
  await openFixture(
    page,
    '<div id="box" style="position:relative;transform:translateZ(0);width:180px;height:160px;overflow:auto;margin:100px;border:2px solid"><div style="height:400px;padding:18px 8px"><war-tooltip open trigger="manual" placement="top" boundary="#box" container="#box" padding="8" match-width="exact" max-width="100px" content="Wrap this longer sentence in the tooltip"><button style="width:140px">Scrollable target</button></war-tooltip></div></div>',
  );
  const box = page.locator('#box'),
    panel = box.locator('[data-war-tooltip-portal]').getByRole('tooltip');
  await expect(panel).toBeVisible();
  await expect(panel).toHaveAttribute('data-side', 'bottom');
  await expect(panel).toHaveCSS('width', '100px');
  const rect = (await box.boundingBox())!,
    before = (await panel.boundingBox())!;
  expect(before.x).toBeGreaterThan(rect.x + 5);
  expect(before.x + before.width).toBeLessThan(rect.x + rect.width - 5);
  await box.evaluate((node) => {
    node.scrollTop = 10;
  });
  await expect
    .poll(async () => (await panel.boundingBox())?.y)
    .toBeCloseTo(before.y - 10, 0);
});
test('tooltip smooths its hover position while keyboard access stays anchored', async ({
  page,
}) => {
  await openFixture(
    page,
    '<war-tooltip follow-cursor cursor-smoothing="0.5" open-delay="0" content="Chart hint"><button style="margin:95px;width:270px;height:90px">Chart</button></war-tooltip>',
  );
  const anchor = page.getByRole('button', { name: 'Chart' }),
    rect = (await anchor.boundingBox())!;
  await page.mouse.move(rect.x + 24, rect.y + 30);
  const panel = page.getByRole('tooltip');
  await expect(panel).toBeVisible();
  const x = (await panel.boundingBox())!.x,
    side = await panel.getAttribute('data-side');
  await page.mouse.move(rect.x + 184, rect.y + 40);
  await expect
    .poll(async () => (await panel.boundingBox())?.x)
    .toBeCloseTo(x + 160, 0);
  await expect(panel).toHaveAttribute('data-side', side!);
  await page.keyboard.press('Tab');
  await expect(anchor).toBeFocused();
  await expect
    .poll(async () => (await panel.boundingBox())?.x)
    .toBeLessThan(x + 150);
});
test('tooltips avoid earlier surfaces and reduced motion removes exit animation', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openFixture(
    page,
    '<button style="margin:130px" id="anchor">Shared anchor</button><war-tooltip target="#anchor" id="first" open animation="scale" duration="1000" stacking="avoid" content="First large tooltip"></war-tooltip><war-tooltip target="#anchor" id="second" animation="scale" duration="1000" stacking="avoid" content="Second large tooltip"></war-tooltip>',
  );
  const first = page.locator('#first').getByRole('tooltip');
  await expect(first).toBeVisible();
  await page.locator('#second').evaluate((tip) => tip.setAttribute('open', ''));
  const second = page.locator('#second').getByRole('tooltip');
  await expect(second).toBeVisible();
  await expect
    .poll(async () => {
      const [a, b] = await Promise.all([
        first.boundingBox(),
        second.boundingBox(),
      ]);
      return (
        !a ||
        !b ||
        (a.x < b.x + b.width &&
          a.x + a.width > b.x &&
          a.y < b.y + b.height &&
          a.y + a.height > b.y)
      );
    })
    .toBe(false);
  await page.locator('#second').evaluate((tip) => tip.removeAttribute('open'));
  await expect(
    page.locator('#second').locator('[part~=tooltip]'),
  ).toHaveAttribute('hidden', '');
});
