import { expect, test, type Page } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

/** Number of nodes each styling example draws. */
const examples: Record<string, number> = {
  'DIAG-A02-F04': 3,
  'DIAG-A02-F05': 4,
  'DIAG-A02-F06': 5,
  'DIAG-A02-F07': 4,
  'DIAG-A02-F17': 5,
  'DIAG-A02-F18': 4,
  'DIAG-A02-F19': 4,
  'DIAG-A02-F20': 4,
  'DIAG-A02-F28': 4,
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
const outline = (page: Page, id: string) =>
  diagram(page).locator(`[data-node-id="${id}"] [part="node"]`);
const computed = (page: Page, id: string, property: string) =>
  outline(page, id).evaluate(
    (element, name) => getComputedStyle(element).getPropertyValue(name),
    property,
  );

for (const scheme of ['light', 'dark'] as const) {
  test(`every WarDiagram styling example paints in ${scheme} mode`, async ({
    page,
  }) => {
    test.slow();
    await page.emulateMedia({ colorScheme: scheme });
    const errors = watchErrors(page);
    for (const [id, count] of Object.entries(examples)) {
      await page.goto(`/components/diagram/${id}/`);
      const nodes = diagram(page).locator('.diagram-node [part="node"]');
      await expect(nodes, id).toHaveCount(count);
      await expect(nodes.first(), id).toBeVisible();
      // Every url() paint must point at a definition in the same shadow tree.
      const dangling = await diagram(page).evaluate((element) => {
        const root = element.shadowRoot!;
        return [
          ...root.querySelectorAll<SVGElement>(
            '.diagram-node, .diagram-node *',
          ),
        ]
          .flatMap((item) =>
            ['fill', 'filter', 'clip-path', 'mask'].map((name) =>
              item.style.getPropertyValue(name),
            ),
          )
          .map((value) => /url\(["']?#([^"')]+)/.exec(value)?.[1])
          .filter((target) => target && !root.getElementById(target));
      });
      expect(dangling, id).toEqual([]);
    }
    expect(errors).toEqual([]);
  });
}

test('WarDiagram fills, strokes and shadows are painted as authored', async ({
  page,
}) => {
  const errors = watchErrors(page);
  await page.goto('/components/diagram/DIAG-A02-F04/');
  await expect(outline(page, 'sales')).toBeVisible();
  expect(await computed(page, 'sales', 'fill')).toBe('rgb(253, 230, 138)');
  // The interior of a node without fill still selects it.
  const hollow = (await outline(page, 'hollow').boundingBox())!;
  await page.mouse.click(
    hollow.x + hollow.width / 2,
    hollow.y + hollow.height / 4,
  );
  await expect(
    diagram(page).locator('[data-node-id="hollow"]'),
  ).toHaveAttribute('aria-selected', 'true');

  await page.goto('/components/diagram/DIAG-A02-F05/');
  await expect(outline(page, 'linear')).toBeVisible();
  expect(await computed(page, 'linear', 'fill')).toMatch(/^url\(/);
  expect(await computed(page, 'risk', 'fill')).toMatch(/^url\(/);

  await page.goto('/components/diagram/DIAG-A02-F06/');
  await expect(outline(page, 'inside')).toBeVisible();
  // A doubled stroke is cut to one side of the outline by a clip path or a mask.
  const strokeOf = (id: string, property: string) =>
    diagram(page)
      .locator(`[data-node-id="${id}"] .node-stroke`)
      .evaluate(
        (element, name) => getComputedStyle(element).getPropertyValue(name),
        property,
      );
  expect(await strokeOf('inside', 'clip-path')).toMatch(/^url\(/);
  expect(await strokeOf('outside', 'mask-image')).toMatch(/^url\(/);
  expect(await strokeOf('inside', 'stroke-width')).toBe('24px');
  expect(await strokeOf('outside', 'stroke-width')).toBe('24px');
  await expect(
    diagram(page).locator('[data-node-id="center"] .node-stroke'),
  ).toHaveCount(0);
  expect(await computed(page, 'styled', 'stroke')).toBe('rgb(220, 38, 38)');
  expect(await computed(page, 'styled', 'stroke-dasharray')).toBe('8px, 4px');

  await page.goto('/components/diagram/DIAG-A02-F07/');
  await expect(outline(page, 'card')).toBeVisible();
  const filter = (id: string) =>
    diagram(page)
      .locator(`[data-node-id="${id}"]`)
      .evaluate((element) => getComputedStyle(element).filter);
  expect(await filter('triangle')).toMatch(/^url\(/);
  expect(await filter('flat')).toBe('none');
  await page.getByLabel('Render shadows').uncheck();
  await expect.poll(() => filter('triangle')).toBe('none');
  expect(errors).toEqual([]);
});

test('WarDiagram resolves the cascade, states, classes and tokens', async ({
  page,
}) => {
  const errors = watchErrors(page);
  await page.goto('/components/diagram/DIAG-A02-F18/');
  const inspector = page.getByLabel('Style inspector');
  await expect(inspector).toContainText('Node review; states: none');
  // Late layout shifts would move the node from under a resting pointer.
  await page.waitForLoadState('networkidle');
  await outline(page, 'partner').hover();
  await expect(inspector).toContainText('Node partner; states: hover');
  await expect(inspector).toContainText('fill: #e0f2fe  <- state:hover');
  expect(await computed(page, 'partner', 'fill')).toBe('rgb(224, 242, 254)');
  await outline(page, 'review').click();
  await expect(inspector).toContainText('stroke: #1d4ed8  <- state:selected');
  expect(await computed(page, 'review', 'stroke-width')).toBe('5px');

  await page.goto('/components/diagram/DIAG-A02-F19/');
  await outline(page, 'docs').click();
  await page.getByRole('button', { name: 'Add critical' }).click();
  await expect(page.getByLabel('Classes of the selected node')).toHaveText(
    'Node docs: classes ["critical"]',
  );
  expect(await computed(page, 'docs', 'fill')).toBe('rgb(254, 226, 226)');

  // Unstyled nodes follow the colour scheme and the brand tokens.
  await page.goto('/components/diagram/DIAG-A02-F20/');
  await expect(outline(page, 'a')).toBeVisible();
  await page.emulateMedia({ colorScheme: 'light' });
  const light = await computed(page, 'a', 'fill');
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect.poll(() => computed(page, 'a', 'fill')).not.toBe(light);
  await page.getByLabel('Palette').selectOption('brand');
  await expect
    .poll(() => computed(page, 'a', 'fill'))
    .toBe('rgb(254, 243, 199)');
  expect(await computed(page, 'a', 'stroke')).toBe('rgb(180, 83, 9)');

  await page.goto('/components/diagram/DIAG-A02-F28/');
  await expect(
    page.getByLabel('High contrast', { exact: true }).last(),
  ).toHaveText('High contrast drawing is on.');
  expect(await computed(page, 'solid', 'fill')).not.toBe('rgb(253, 230, 138)');
  expect(await computed(page, 'gradient', 'fill')).toMatch(/^url\(/);
  await expect(diagram(page).locator('defs linearGradient')).toHaveCount(0);
  await page.emulateMedia({ forcedColors: 'active' });
  await page
    .getByRole('combobox', { name: 'High contrast' })
    .selectOption('off');
  await expect(diagram(page).locator('defs linearGradient')).toHaveCount(1);
  expect(errors).toEqual([]);
});
