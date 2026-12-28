/** `exportNode` of `war-diagram` (#4249): the application's drawing in SVG and PNG, bundled. */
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

type Exporter = {
  exportNode: unknown;
  exportSvg(): string;
  exportPng(options: object): Promise<Blob>;
};

/** Sets a hook that marks node "a" with its slotted text, plus things an export must not carry. */
const setHook = (page: Page) =>
  page.evaluate(() => {
    const element = document.querySelector(
      'war-diagram',
    ) as unknown as Exporter & HTMLElement;
    element.insertAdjacentHTML('beforeend', '<div slot="node:a">Tarjeta</div>');
    element.exportNode = ({
      node,
      width,
      height,
      element: slotted,
    }: {
      node: { id: string };
      width: number;
      height: number;
      element: Element | null;
    }) =>
      node.id === 'a'
        ? `<rect class="card" width="${width}" height="${height}" fill="#ff0000" onclick="alert(1)"/>` +
          `<text x="8" y="20">${slotted?.textContent}</text><script>alert(1)</script><image href="https://example.com/x.png"/>`
        : null;
  });

for (const bundler of BUNDLERS) {
  test.describe(bundler, () => {
    test('draws the application content of a node, cleaned', async ({
      page,
    }) => {
      await openDiagram(page, await getApp(bundler), { 'html-overlay': '' });
      await setHook(page);
      const read = () =>
        page.evaluate(() =>
          (
            document.querySelector('war-diagram') as unknown as Exporter
          ).exportSvg(),
        );
      await expect.poll(read).toContain('Tarjeta');
      const drawing = await read();
      expect(drawing).toContain('class="card"');
      expect(drawing).not.toMatch(/onclick|<script|example\.com/);
      // The other node keeps its default label.
      expect(drawing).toContain('Beta');
      expect(drawing).not.toContain('>Alfa<');
    });

    test('draws over a table where the table is', async ({ page }) => {
      await openDiagram(page, await getApp(bundler));
      const drawing = await page.evaluate(async () => {
        const element = document.querySelector(
          'war-diagram',
        ) as unknown as Exporter & {
          model: { addNode(node: unknown): void };
          updateComplete: Promise<unknown>;
        };
        element.model.addNode({
          id: 't',
          type: 'er-table',
          x: 40,
          y: 200,
          width: 200,
          height: 90,
          data: {
            name: 'clientes',
            columns: [{ id: 'c', name: 'codigo', type: 'INTEGER' }],
          },
        });
        element.exportNode = ({ node }: { node: { id: string } }) =>
          node.id === 't' ? '<text class="mine" y="20">Mine</text>' : null;
        await element.updateComplete;
        await element.exportPng({ scale: 1 });
        return element.exportSvg();
      });
      expect(drawing).toMatch(
        /<g[^>]*transform="translate\(40 200\)"[^>]*><text class="mine"/,
      );
      expect(drawing).not.toContain('>codigo<');
      expect(drawing).not.toContain('>clientes<');
    });

    test('paints it in the PNG', async ({ page }) => {
      await openDiagram(page, await getApp(bundler));
      await setHook(page);
      const red = await page.evaluate(async () => {
        const blob = await (
          document.querySelector('war-diagram') as unknown as Exporter
        ).exportPng({ scale: 1 });
        const image = await createImageBitmap(blob);
        const canvas = new OffscreenCanvas(image.width, image.height);
        const context = canvas.getContext('2d')!;
        context.drawImage(image, 0, 0);
        const { data } = context.getImageData(0, 0, image.width, image.height);
        let count = 0;
        for (let i = 0; i < data.length; i += 4)
          if (data[i] === 255 && data[i + 1] === 0 && data[i + 2] === 0)
            count++;
        return count;
      });
      expect(red).toBeGreaterThan(500);
    });
  });
}
