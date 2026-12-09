import { expect, test, type Page } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

/** Number of nodes each DIAG-A02 example draws. */
const examples: Record<string, number> = {
  'DIAG-A02-F01': 7,
  'DIAG-A02-F02': 3,
  'DIAG-A02-F03': 4,
  'DIAG-A02-F08': 16,
  'DIAG-A02-F09': 9,
  'DIAG-A02-F15': 3,
  'DIAG-A02-F16': 3,
  'DIAG-A02-F23': 5,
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

const diagram = (page: Page) => page.locator('war-diagram').first();

for (const scheme of ['light', 'dark'] as const) {
  test(`every WarDiagram shape example paints its shapes in ${scheme} mode`, async ({
    page,
  }) => {
    test.slow();
    await page.emulateMedia({ colorScheme: scheme });
    const errors = watchErrors(page);
    for (const [id, count] of Object.entries(examples)) {
      await page.goto(`/components/diagram/${id}/`);
      const nodes = diagram(page).locator('.diagram-node [part="node"]');
      await expect(nodes, id).toHaveCount(count);
      // Lazy shape sets replace the placeholder rectangles once loaded.
      if (id === 'DIAG-A02-F08')
        await expect(
          diagram(page).locator('[data-shape^="flow."]'),
        ).toHaveCount(16);
      if (id === 'DIAG-A02-F09')
        await expect(diagram(page).locator('[data-shape^="geo."]')).toHaveCount(
          9,
        );
      const painted = await nodes.evaluateAll((items) =>
        items.map((item) => {
          const box = item.getBoundingClientRect();
          const style = getComputedStyle(item);
          return (
            item.namespaceURI === 'http://www.w3.org/2000/svg' &&
            box.width > 10 &&
            box.height > 10 &&
            style.fill !== 'none' &&
            style.fill !== style.stroke
          );
        }),
      );
      expect(painted, id).toEqual(Array(count).fill(true));
    }
    expect(errors).toEqual([]);
  });
}

test('WarDiagram shape picker changes the selected node and edges follow outlines', async ({
  page,
}) => {
  const errors = watchErrors(page);
  await page.goto('/components/diagram/DIAG-A02-F01/');
  const circle = diagram(page).locator('[data-node-id="circle"]');
  await circle.locator('[part="node"]').click();
  await page.getByLabel('Shape of the selected node').selectOption('diamond');
  await expect(circle).toHaveAttribute('data-shape', 'diamond');
  await expect(circle).toHaveAttribute('aria-roledescription', 'diamond node');
  await expect(page.getByRole('log')).toContainText(
    '"previous":"circle","shape":"diamond"',
  );

  await page.goto('/components/diagram/DIAG-A02-F23/');
  const hub = diagram(page).locator('[data-node-id="hub"] [part="node"]');
  await expect(hub).toBeVisible();
  await expect(diagram(page).locator('[part="anchor"]')).toHaveCount(20);
  /** Distance from each edge start to the hub outline, in model units. */
  const gaps = () =>
    diagram(page).evaluate((element) => {
      const host = element as HTMLElement & {
        intersectShapeOutline(
          id: string,
          toward: { x: number; y: number },
        ): { x: number; y: number };
      };
      return [...host.shadowRoot!.querySelectorAll('.connector')].map(
        (line) => {
          const value = (name: string) => Number(line.getAttribute(name));
          const start = { x: value('x1'), y: value('y1') };
          const end = { x: value('x2'), y: value('y2') };
          const onOutline = host.intersectShapeOutline('hub', end);
          return Math.hypot(start.x - onOutline.x, start.y - onOutline.y);
        },
      );
    });
  expect(Math.max(...(await gaps()))).toBeLessThan(0.01);
  const box = (await hub.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(
    box.x + box.width / 2 + 60,
    box.y + box.height / 2 - 30,
    {
      steps: 5,
    },
  );
  await page.mouse.up();
  const moved = (await hub.boundingBox())!;
  expect(moved.x - box.x).toBeCloseTo(60, 0);
  expect(moved.y - box.y).toBeCloseTo(-30, 0);
  expect(Math.max(...(await gaps()))).toBeLessThan(0.01);
  await expect(page.getByLabel('Anchors of the selected node')).toContainText(
    "getShapeAnchors('hub'): top (360, 100)",
  );
  expect(errors).toEqual([]);
});
