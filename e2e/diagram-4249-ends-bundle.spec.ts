/** Sliding connector ends and blended strokes of `war-diagram` (#4249), bundled. */
import { expect, test, type Page } from '@playwright/test';
import {
  BUNDLERS,
  loadApp,
  openDiagram,
  type Bundler,
} from './diagram-4249-app.js';

const apps = new Map<Bundler, Promise<Map<string, string>>>();
const getApp = (bundler: Bundler) => {
  if (!apps.has(bundler)) apps.set(bundler, loadApp(bundler));
  return apps.get(bundler)!;
};

type End = { side?: string; offset?: number };
type Model = {
  connectors: { source: End; target: End; style?: object }[];
  addConnector(connector: object): void;
  removeConnector(id: string): void;
};

const source = (page: Page) =>
  page.evaluate(
    () =>
      (document.querySelector('war-diagram') as unknown as { model: Model })
        .model.connectors[0]!.source,
  );

for (const bundler of BUNDLERS) {
  test.describe(bundler, () => {
    test('slides an end along the border with the pointer and the keyboard', async ({
      page,
    }) => {
      await openDiagram(
        page,
        await getApp(bundler),
        { 'connector-editing': '' },
        { selectedConnectorIds: ['ab'] },
      );
      const handle = page.locator('war-diagram [data-end="source"]');
      await expect(handle).toBeVisible();
      const node = (await page
        .locator('war-diagram g[data-node-id="a"] [part="node"]')
        .boundingBox())!;
      await handle.hover();
      await page.mouse.down();
      await page.mouse.move(node.x + node.width / 4, node.y + node.height + 8, {
        steps: 8,
      });
      await page.mouse.up();
      await expect.poll(async () => (await source(page)).side).toBe('bottom');
      expect((await source(page)).offset).toBeCloseTo(0.25, 1);
      const before = (await source(page)).offset!;
      await handle.focus();
      await page.keyboard.press('ArrowRight');
      await expect
        .poll(async () => (await source(page)).offset)
        .toBeCloseTo(before + 0.05, 2);
      await page.keyboard.press('ArrowUp');
      await expect.poll(async () => (await source(page)).side).toBe('top');
    });

    test('blends the two colours, on screen and in the export', async ({
      page,
    }) => {
      await openDiagram(page, await getApp(bundler));
      await page.evaluate(() => {
        const element = document.querySelector('war-diagram') as unknown as {
          model: Model;
          requestUpdate(): void;
        };
        // `connectors` gives copies: the changed one goes back through the model.
        const connector = element.model.connectors[0]!;
        element.model.removeConnector('ab');
        element.model.addConnector({
          ...connector,
          style: { strokeGradient: { from: '#ff0000', to: '#0000ff' } },
        });
        element.requestUpdate();
      });
      await expect(page.locator('war-diagram linearGradient')).toHaveCount(1);
      await expect(page.locator('war-diagram [part="connector"]')).toHaveCSS(
        'stroke',
        /url\(/,
      );
      const drawing = await page.evaluate(() =>
        (
          document.querySelector('war-diagram') as unknown as {
            exportSvg(): string;
          }
        ).exportSvg(),
      );
      const id = /<linearGradient[^>]* id="([^"]+)"/.exec(drawing)![1]!;
      expect(drawing).toContain(`url(&quot;#${id}&quot;)`);
      expect(drawing).toContain('rgb(255, 0, 0)');
    });
  });
}
