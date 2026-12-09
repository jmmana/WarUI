import { expect, test, type Page } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

/** Number of connectors each DIAG-A03 example draws. */
const examples: Record<string, number> = {
  'DIAG-A03-F01': 3,
  'DIAG-A03-F02': 2,
  'DIAG-A03-F03': 4,
  'DIAG-A03-F04': 5,
  'DIAG-A03-F05': 4,
  'DIAG-A03-F06': 4,
  'DIAG-A03-F07': 3,
  'DIAG-A03-F08': 1,
  'DIAG-A03-F09': 2,
  'DIAG-A03-F10': 2,
  'DIAG-A03-F21': 6,
};

function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error' || message.type() === 'warning')
      errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(String(error)));
  return errors;
}

type Point = { x: number; y: number };
type Host = HTMLElement & {
  selectedConnectorIds: string[];
  selectedIds: string[];
  getConnectorRoute(id: string): {
    type: string;
    points: Point[];
    path: string;
  };
  modelToClient(point: Point): Point;
};

const diagram = (page: Page) => page.locator('war-diagram').first();
const connector = (page: Page, id: string) =>
  diagram(page).locator(`[data-connector-id="${id}"]`);
/** Mouse positions outside the window do nothing, so the whole diagram is brought into view. */
const reveal = (page: Page) =>
  diagram(page).evaluate((element) =>
    element.scrollIntoView({ block: 'center' }),
  );
const selection = (page: Page) =>
  diagram(page).evaluate((element) => (element as Host).selectedConnectorIds);
/** Page position of a point at a fraction of the drawn line. */
const along = (page: Page, id: string, fraction: number) =>
  connector(page, id)
    .locator('.connector')
    .evaluate((element, share) => {
      const path = element as SVGPathElement;
      const point = path.getPointAtLength(path.getTotalLength() * share);
      const matrix = path.getScreenCTM()!;
      return {
        x: matrix.a * point.x + matrix.e,
        y: matrix.d * point.y + matrix.f,
      };
    }, fraction);

for (const scheme of ['light', 'dark'] as const) {
  test(`every WarDiagram connector example paints its connectors in ${scheme} mode`, async ({
    page,
  }) => {
    test.slow();
    await page.emulateMedia({ colorScheme: scheme });
    const errors = watchErrors(page);
    for (const [id, count] of Object.entries(examples)) {
      await page.goto(`/components/diagram/${id}/`);
      const lines = diagram(page).locator('.diagram-connector .connector');
      await expect(lines, id).toHaveCount(count);
      const painted = await lines.evaluateAll((items) =>
        items.map((item) => {
          const path = item as SVGPathElement;
          const style = getComputedStyle(path);
          return (
            path.namespaceURI === 'http://www.w3.org/2000/svg' &&
            path.getTotalLength() > 20 &&
            style.fill === 'none' &&
            style.stroke !== 'none' &&
            parseFloat(style.strokeWidth) >= 1
          );
        }),
      );
      expect(painted, id).toEqual(Array(count).fill(true));
    }
    expect(errors).toEqual([]);
  });
}

test('WarDiagram connectors are selected near the line, by keyboard, and cleared on the surface', async ({
  page,
}) => {
  const errors = watchErrors(page);
  await page.goto('/components/diagram/DIAG-A03-F05/');
  await expect(connector(page, 'order-stock')).toBeVisible();
  await page.waitForLoadState('networkidle');
  await reveal(page);
  // Six pixels beside the 2 px line is still inside the 16 px hit area.
  const first = await along(page, 'order-stock', 0.5);
  await page.mouse.move(first.x, first.y + 6);
  await expect(connector(page, 'order-stock')).toHaveClass(/hover/);
  await page.mouse.click(first.x, first.y + 6);
  expect(await selection(page)).toEqual(['order-stock']);
  await expect(connector(page, 'order-stock')).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  const second = await along(page, 'invoice-ship', 0.5);
  await page.keyboard.down('Shift');
  await page.mouse.click(second.x, second.y - 5);
  await page.keyboard.up('Shift');
  expect(await selection(page)).toEqual(['order-stock', 'invoice-ship']);
  await expect(page.getByLabel('Selected connectors')).toHaveText(
    'selectedConnectorIds: ["order-stock","invoice-ship"]',
  );
  // Well away from any line nothing is hit and the selection is cleared.
  await page.mouse.click(first.x, first.y + 60);
  expect(await selection(page)).toEqual([]);
  await connector(page, 'stock-ship').focus();
  await page.keyboard.press('Enter');
  expect(await selection(page)).toEqual(['stock-ship']);
  await page.keyboard.press('Space');
  expect(await selection(page)).toEqual(['stock-ship']);
  expect(errors).toEqual([]);
});

test('WarDiagram routes follow dragged nodes and keep their geometry', async ({
  page,
}) => {
  const errors = watchErrors(page);
  await page.goto('/components/diagram/DIAG-A03-F06/');
  await expect(connector(page, 'order-ship')).toBeVisible();
  await page.waitForLoadState('networkidle');
  await reveal(page);
  const route = (id: string) =>
    diagram(page).evaluate(
      (element, name) => (element as Host).getConnectorRoute(name),
      id,
    );
  const axisAligned = (points: Point[]) =>
    points
      .slice(1)
      .every(
        (point, index) =>
          Math.abs(point.x - points[index]!.x) < 0.01 ||
          Math.abs(point.y - points[index]!.y) < 0.01,
      );
  expect(axisAligned((await route('order-ship')).points)).toBe(true);
  const ship = diagram(page).locator('[data-node-id="Ship"] [part="node"]');
  const box = (await ship.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x - 120, box.y - 60, { steps: 6 });
  await page.mouse.up();
  for (const id of [
    'order-stock',
    'order-ship',
    'invoice-ship',
    'order-invoice',
  ]) {
    const moved = await route(id);
    expect(moved.type, id).toBe('orthogonal');
    expect(axisAligned(moved.points), id).toBe(true);
  }
  await expect(page.getByLabel('Route')).not.toHaveText(
    "getConnectorRoute('order-ship'): orthogonal; (160, 72) (270, 72) (270, 292) (380, 292)",
  );

  // Decorators sit on the node outline and point along the line.
  await page.goto('/components/diagram/DIAG-A03-F03/');
  const arrow = connector(page, 'a').locator('[data-decorator="target"]');
  await expect(arrow).toBeVisible();
  expect(await arrow.getAttribute('transform')).toBe(
    'translate(380 72) rotate(0)',
  );
  await page.getByLabel('Target decorator').selectOption('crows-foot');
  await expect(
    connector(page, 'a').locator('[data-decorator="target"]'),
  ).toHaveAttribute('data-shape', 'crows-foot');

  // Labels are drawn on the route and parallel connectors stay apart.
  await page.goto('/components/diagram/DIAG-A03-F10/');
  const label = connector(page, 'main').locator('.connector-label');
  await expect(label).toHaveText('approved');
  const middle = await along(page, 'main', 0.5);
  const labelBox = (await label.boundingBox())!;
  expect(Math.abs(labelBox.x + labelBox.width / 2 - middle.x)).toBeLessThan(12);
  expect(Math.abs(labelBox.y + labelBox.height / 2 - middle.y)).toBeLessThan(
    12,
  );

  await page.goto('/components/diagram/DIAG-A03-F21/');
  await expect(connector(page, 'start')).toBeVisible();
  const middles = await Promise.all(
    ['start', 'resume', 'stop'].map((id) => along(page, id, 0.5)),
  );
  expect(middles[1]!.y - middles[0]!.y).toBeGreaterThan(15);
  expect(middles[2]!.y - middles[1]!.y).toBeGreaterThan(15);
  expect(await connector(page, 'tick').getAttribute('data-route')).toBe('loop');
  expect(errors).toEqual([]);
});
