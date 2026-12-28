/** Texts, reset button, drag event, minimap colour and wheel of `war-diagram` (#4249), bundled. */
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

const diagram = (page: Page) => page.locator('war-diagram');

/** Every `aria-label`, role description and description the diagram shows. */
const readNames = (page: Page) =>
  page.evaluate(() => {
    const root = document.querySelector('war-diagram')!.shadowRoot!;
    const names = [
      'aria-label',
      'aria-roledescription',
      'aria-description',
      'title',
    ];
    return [...root.querySelectorAll('*')]
      .flatMap((element) => names.map((name) => element.getAttribute(name)))
      .filter(Boolean)
      .join(' | ');
  });

const ENGLISH =
  /\b(nodes?|connectors?|connections?|from|to|group|Diagram|incoming|outgoing|View only|Rotate|Waypoint|scroll)\b/;

for (const bundler of BUNDLERS) {
  test.describe(bundler, () => {
    test('speaks Spanish with locale="es"', async ({ page }) => {
      await openDiagram(
        page,
        await getApp(bundler),
        { locale: 'es', minimap: '', 'connector-editing': '' },
        { a11yConnectionCounts: true },
      );
      await expect.poll(() => readNames(page)).toContain('Diagrama; 2 nodos');
      const names = await readNames(page);
      expect(names).toContain('Conector de Alfa a Beta');
      expect(names).not.toMatch(ENGLISH);
      const live = await page.evaluate(async () => {
        const element = document.querySelector('war-diagram') as unknown as {
          navigateDirection(from: string, direction: string): void;
          updateComplete: Promise<unknown>;
          shadowRoot: ShadowRoot;
        };
        element.navigateDirection('a', 'up');
        await element.updateComplete;
        return element.shadowRoot.textContent ?? '';
      });
      expect(live).toContain('No hay ningún nodo arriba');
      const drawing = await page.evaluate(() =>
        (
          document.querySelector('war-diagram') as unknown as {
            exportSvg(): string;
          }
        ).exportSvg(),
      );
      expect(drawing).toContain('<title>Diagrama</title>');
      expect(drawing).toContain('2 nodos y 1 conector.');
    });

    test('keeps the English texts, with a singular', async ({ page }) => {
      await openDiagram(page, await getApp(bundler));
      await expect.poll(() => readNames(page)).toContain('Diagram; 2 nodes');
      const drawing = await page.evaluate(() =>
        (
          document.querySelector('war-diagram') as unknown as {
            exportSvg(): string;
          }
        ).exportSvg(),
      );
      expect(drawing).toContain('2 nodes and 1 connector.');
    });

    test('hides the reset button and still resets with R', async ({ page }) => {
      const app = await getApp(bundler);
      const select = { selectedConnectorIds: ['ab'] };
      await openDiagram(page, app, { 'connector-editing': '' }, select);
      await expect(
        diagram(page).locator('[part="reset-path-label"]'),
      ).toHaveText('Reset path');
      await openDiagram(
        page,
        app,
        { 'connector-editing': '', 'reset-path-button': 'false' },
        select,
      );
      await expect(diagram(page).locator('.war-waypoint')).toHaveCount(1);
      await expect(
        diagram(page).locator('[part="reset-path"], [part="reset-path-label"]'),
      ).toHaveCount(0);
      await diagram(page).locator('.diagram-connector').focus();
      await page.keyboard.press('r');
      await expect(diagram(page).locator('.war-waypoint')).toHaveCount(0);
    });

    test('sends war-node-drag once a frame for the whole selection', async ({
      page,
    }) => {
      await openDiagram(
        page,
        await getApp(bundler),
        {},
        { selectedIds: ['a', 'b'] },
      );
      const node = diagram(page).locator('[part="node"]').first();
      await expect(node).toBeVisible();
      await page.evaluate(() => {
        const events: unknown[] = [];
        let frame = 0;
        const count = () => requestAnimationFrame(() => (frame++, count()));
        count();
        Object.assign(window, { events });
        for (const type of ['war-node-drag', 'war-node-move'])
          document
            .querySelector('war-diagram')!
            .addEventListener(type, (event) => {
              const { id, ids, node } = (event as CustomEvent).detail;
              events.push({
                type,
                id,
                ids,
                x: node.x,
                frame,
                cancelable: event.cancelable,
              });
            });
      });
      const box = (await node.boundingBox())!;
      await page.mouse.move(box.x + 20, box.y + 20);
      await page.mouse.down();
      await page.mouse.move(box.x + 100, box.y + 80, { steps: 20 });
      const read = () =>
        page.evaluate(
          () =>
            (
              window as unknown as {
                events: {
                  type: string;
                  frame: number;
                  ids?: string[];
                  cancelable: boolean;
                }[];
              }
            ).events,
        );
      await expect.poll(async () => (await read()).length).toBeGreaterThan(0);
      const drags = await read();
      expect(
        drags.every(
          (event) => event.type === 'war-node-drag' && !event.cancelable,
        ),
      ).toBe(true);
      expect(drags[0]).toMatchObject({ id: 'a', ids: ['a', 'b'] });
      expect(new Set(drags.map((event) => event.frame)).size).toBe(
        drags.length,
      );
      await page.mouse.up();
      await expect
        .poll(async () =>
          (await read()).some((event) => event.type === 'war-node-move'),
        )
        .toBe(true);
    });

    test('draws each node in the minimap with its own colour', async ({
      page,
    }) => {
      await openDiagram(page, await getApp(bundler), { minimap: '' });
      const boxes = diagram(page).locator('.minimap-node');
      await expect(boxes).toHaveCount(2);
      await expect(boxes.first()).toHaveCSS('fill', 'rgb(245, 158, 11)');
      await expect(boxes.last()).not.toHaveCSS('fill', 'rgb(245, 158, 11)');
    });

    test('zooms with the wheel over a button in a node, and leaves a list to scroll', async ({
      page,
    }) => {
      await openDiagram(page, await getApp(bundler), { 'html-overlay': '' });
      await page.evaluate(() => {
        document.querySelector('war-diagram')!.insertAdjacentHTML(
          'beforeend',
          `<button slot="node:a" style="pointer-events:auto">Pulsar</button>
           <div slot="node:b" style="pointer-events:auto;overflow:auto;height:100%;min-height:0">${'<p style="margin:0">fila</p>'.repeat(20)}</div>`,
        );
      });
      const zoom = () =>
        page.evaluate(
          () =>
            (
              document.querySelector('war-diagram') as unknown as {
                viewport: { zoom: number };
              }
            ).viewport.zoom,
        );
      const list = page.locator('war-diagram > div');
      await list.hover();
      const before = await zoom();
      await page.mouse.wheel(0, 40);
      await expect
        .poll(() => list.evaluate((element) => element.scrollTop))
        .toBeGreaterThan(0);
      expect(await zoom()).toBe(before);
      await page.locator('war-diagram > button').hover();
      await page.mouse.wheel(0, -100);
      await expect.poll(zoom).toBeGreaterThan(before);
    });
  });
}
