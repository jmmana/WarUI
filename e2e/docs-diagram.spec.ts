import { expect, test, type Page } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

const features = Array.from(
  { length: 27 },
  (_, index) => `DIAG-A01-F${String(index + 1).padStart(2, '0')}`,
);

/** Fails the test on any console error or uncaught exception. */
function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(String(error)));
  return errors;
}

const diagram = (page: Page) => page.locator('war-diagram').first();

const state = (page: Page) =>
  diagram(page).evaluate((element) => {
    const host = element as HTMLElement & {
      viewport: { x: number; y: number; zoom: number };
      selectedIds: string[];
      model: { nodes: { x: number; y: number }[] };
    };
    return {
      x: host.viewport.x,
      y: host.viewport.y,
      zoom: host.viewport.zoom,
      selected: host.selectedIds,
      first: host.model.nodes[0]!,
    };
  });

// One test per example page, so a slow page cannot spend the budget of the others.
for (const path of ['', ...features.map((id) => `${id}/`)]) {
  test(`WarDiagram viewport example ${path || 'index'} paints its nodes without errors`, async ({
    page,
  }) => {
    const errors = watchErrors(page);
    await page.goto(`/components/diagram/${path}`);
    const nodes = diagram(page).locator('.diagram-node [part="node"]');
    await expect(nodes.first(), path).toBeVisible();
    // Elements created in the HTML namespace exist but are never painted.
    expect(
      await nodes.evaluateAll((items) =>
        items.map((item) => item.namespaceURI),
      ),
      path,
    ).toEqual(Array(3).fill('http://www.w3.org/2000/svg'));
    expect(errors).toEqual([]);
  });
}

test('WarDiagram draws at the viewport scale and responds to mouse and keyboard', async ({
  page,
}) => {
  const errors = watchErrors(page);
  await page.goto('/components/diagram/DIAG-A01-F01/');
  const surface = diagram(page).locator('svg[part="surface"]');
  const node = diagram(page).locator('.diagram-node [part="node"]').first();
  await expect(node).toBeVisible();
  await surface.scrollIntoViewIfNeeded();
  const before = await state(page);
  expect(before).toMatchObject({ x: 0, y: 0, zoom: 1, selected: [] });
  // One model unit is one pixel at 100%: the first node is 140 by 64 at (40, 80).
  const surfaceBox = (await surface.boundingBox())!;
  const nodeBox = (await node.boundingBox())!;
  // The outline without its stroke, in page pixels.
  const drawn = await node.evaluate((element) => {
    const shape = element as SVGGraphicsElement;
    const box = shape.getBBox();
    const matrix = shape.getScreenCTM()!;
    return [
      matrix.e + box.x * matrix.a,
      matrix.f + box.y * matrix.d,
      box.width * matrix.a,
      box.height * matrix.d,
    ];
  });
  [surfaceBox.x + 40, surfaceBox.y + 80, 140, 64].forEach((expected, index) =>
    expect(Math.abs(drawn[index]! - expected)).toBeLessThan(1),
  );

  const centre = {
    x: nodeBox.x + nodeBox.width / 2,
    y: nodeBox.y + nodeBox.height / 2,
  };
  await page.mouse.click(centre.x, centre.y);
  expect((await state(page)).selected).toHaveLength(1);

  await page.mouse.move(centre.x, centre.y);
  await page.mouse.down();
  await page.mouse.move(centre.x + 30, centre.y + 20, { steps: 4 });
  await page.mouse.up();
  expect((await state(page)).first).toMatchObject({ x: 70, y: 100 });

  // Dragging the empty surface pans; the wheel zooms.
  const empty = {
    x: surfaceBox.x + surfaceBox.width - 30,
    y: surfaceBox.y + surfaceBox.height - 30,
  };
  await page.mouse.move(empty.x, empty.y);
  await page.mouse.down();
  await page.mouse.move(empty.x - 50, empty.y - 25, { steps: 4 });
  await page.mouse.up();
  expect(await state(page)).toMatchObject({ x: -50, y: -25 });
  await page.mouse.wheel(0, -120);
  await expect.poll(async () => (await state(page)).zoom).toBeGreaterThan(1);

  await surface.focus();
  // Wheel events can still be arriving: wait for the viewport to settle.
  let panned = await state(page);
  await expect
    .poll(async () => {
      const previous = panned;
      panned = await state(page);
      return panned.zoom === previous.zoom && panned.x === previous.x;
    })
    .toBe(true);
  await page.keyboard.press('ArrowRight');
  // A scroll bar appearing resizes the surface, which shifts the view a little.
  expect(Math.abs((await state(page)).x - (panned.x - 48))).toBeLessThan(10);
  await page.keyboard.press('-');
  expect((await state(page)).zoom).toBeLessThan(panned.zoom);
  expect(errors).toEqual([]);
});

test('WarDiagram can be created with createElement and keeps an application tabindex', async ({
  page,
}) => {
  await page.goto('/components/diagram/');
  await expect(diagram(page)).toBeVisible();
  expect(
    await page.evaluate(() => {
      const fresh = document.createElement('war-diagram');
      const attributes = fresh.getAttributeNames();
      fresh.setAttribute('tabindex', '-1');
      document.body.append(fresh);
      const kept = fresh.getAttribute('tabindex');
      fresh.remove();
      return { attributes, kept };
    }),
  ).toEqual({ attributes: [], kept: '-1' });
  expect(await diagram(page).getAttribute('tabindex')).toBe('0');
});
