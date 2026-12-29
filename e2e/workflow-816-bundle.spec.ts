/** Selection, focus, moving and nudging of `war-workflow-designer` (#816), bundled. */
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { BUNDLERS, createFlow, openDesigner } from './workflow-816-app.js';

const ROW = createFlow([
  [0, 0],
  [0, 160],
  [0, 320],
  [300, 160],
  [300, 320],
]);

type App = Awaited<ReturnType<typeof openDesigner>>;

/** Puts the diagram at a zoom, with its origin at a point of the canvas. */
const look = (app: App, zoom: number, x: number, y: number) =>
  app.designer.evaluate(
    async (element, at) => {
      const canvas = element.shadowRoot!.querySelector('war-diagram')!;
      canvas.setViewport({ ...canvas.viewport, ...at });
      await canvas.updateComplete;
    },
    { zoom, x, y },
  );

/** Contrast of the focus ring of step `a` with its card and the canvas. */
const contrast = (app: App) =>
  app.card('a').evaluate((card) => {
    const light = (color: string) => {
      const [r, g, b] = color
        .match(/[\d.]+/g)!
        .slice(0, 3)
        .map((value) => {
          const part = Number(value) / 255;
          return part <= 0.03928
            ? part / 12.92
            : ((part + 0.055) / 1.055) ** 2.4;
        });
      return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
    };
    const ratio = (one: string, two: string) => {
      const [high, low] = [light(one), light(two)].sort((a, b) => b - a);
      return (high! + 0.05) / (low! + 0.05);
    };
    // The first painted background under the card, through shadow roots.
    let under: Element | null = (card.getRootNode() as ShadowRoot).host;
    const root = card.getRootNode() as ShadowRoot;
    under = root.querySelector('war-diagram');
    let canvas = 'rgba(0, 0, 0, 0)';
    while (under && /^rgba\(.*, 0\)$|transparent/.test(canvas)) {
      canvas = getComputedStyle(under).backgroundColor;
      under =
        under.parentElement ?? (under.getRootNode() as ShadowRoot).host ?? null;
    }
    const style = getComputedStyle(card);
    return {
      style: style.outlineStyle,
      canvas,
      onCard: ratio(style.outlineColor, style.backgroundColor),
      onCanvas: ratio(style.outlineColor, canvas),
    };
  });

/** A point of empty canvas below the flow, between `c` and `e`. */
async function gap(app: Awaited<ReturnType<typeof openDesigner>>) {
  const [c, e] = [await app.middle('c'), await app.middle('e')];
  const box = (await app.card('c').boundingBox())!;
  return { x: (c.x + e.x) / 2, y: c.y + box.height * 1.5 };
}

for (const bundler of BUNDLERS) {
  test.describe(bundler, () => {
    test('F01 selects with a click and clears on the canvas', async ({
      page,
    }) => {
      const app = await openDesigner(page, bundler, ROW);
      await app.card('a').click();
      expect(await app.selection()).toEqual(['a']);
      await app.card('a').click();
      expect(await app.events('selection-change')).toHaveLength(1);
      await app.card('b').click();
      expect((await app.events('selection-change')).at(-1)).toMatchObject({
        added: ['b'],
        removed: ['a'],
        current: ['b'],
      });
      await expect(app.designer.locator('.selection-status')).toContainText(
        'Step b',
      );
      await expect(app.designer.locator('[data-node-id="b"]')).toHaveAttribute(
        'aria-selected',
        'true',
      );
      const free = await gap(app);
      await page.mouse.click(free.x, free.y);
      expect(await app.selection()).toEqual([]);
      // A connection is selected by a click on its line.
      const [from, to] = [await app.middle('a'), await app.middle('b')];
      await page.mouse.click(from.x + 3, (from.y + to.y) / 2 + 12);
      expect(await app.selection()).toEqual(['ab']);
      expect(app.errors).toEqual([]);
    });

    test('F01 honours clearOnCanvasClick and selectable', async ({ page }) => {
      const app = await openDesigner(page, bundler, ROW, {
        clearOnCanvasClick: false,
      });
      await app.card('a').click();
      const free = await gap(app);
      await page.mouse.click(free.x, free.y);
      expect(await app.selection()).toEqual(['a']);
      await app.designer.evaluate((element) => {
        (element as unknown as { options: unknown }).options = {
          selectable: false,
        };
      });
      await app.card('b').click();
      expect(await app.selection()).toEqual(['a']);
      expect(await app.events('selection-change')).toHaveLength(1);
    });

    test('F02 adds and toggles with the modifiers', async ({ page }) => {
      const app = await openDesigner(page, bundler, ROW, { platform: 'mac' });
      await expect(
        app.designer.locator('[aria-multiselectable="true"]').first(),
      ).toBeAttached();
      await app.card('a').click();
      await app.card('b').click({ modifiers: ['Shift'] });
      await app.card('c').click({ modifiers: ['Meta'] });
      expect(await app.selection()).toEqual(['a', 'b', 'c']);
      await app.card('b').click({ modifiers: ['Meta'] });
      expect(await app.selection()).toEqual(['a', 'c']);
      const free = await gap(app);
      await page.keyboard.down('Shift');
      await page.mouse.click(free.x, free.y);
      await page.keyboard.up('Shift');
      expect(await app.selection()).toEqual(['a', 'c']);
      await app.designer.evaluate((element) => {
        (element as unknown as { options: unknown }).options = {
          multiSelect: false,
        };
      });
      await app.card('d').click({ modifiers: ['Shift'] });
      expect(await app.selection()).toEqual(['d']);
      expect(app.errors).toEqual([]);
    });

    test('F03 selects from code, controlled or not', async ({ page }) => {
      const app = await openDesigner(page, bundler, ROW);
      await app.call('select', ['a', 'nope']);
      await app.call('select', ['b'], { append: true });
      expect(await app.selection()).toEqual(['a', 'b']);
      expect((await app.events('selection-change'))[0]).toMatchObject({
        source: 'api',
      });
      await app.call('deleteElements', ['b']);
      expect(await app.selection()).toEqual(['a']);
      await app.designer.evaluate((element) => {
        (element as unknown as { selection: string[] }).selection = ['c'];
      });
      await app.card('d').click();
      expect(await app.selection()).toEqual(['c']);
      expect((await app.events('selection-change')).at(-1)).toMatchObject({
        current: ['d'],
        source: 'user',
      });
    });

    test('F04 selects with a rectangle, contained or crossed', async ({
      page,
    }) => {
      const app = await openDesigner(page, bundler, ROW, { marquee: true });
      // From between the columns, level with `c`, up to the middle of `d`.
      const from = await gap(app);
      const middle = await app.middle('d');
      // Past the middle, so the line between `d` and `e` is clearly crossed.
      const to = { x: middle.x + 6, y: middle.y };
      const by = { x: to.x - from.x, y: to.y - from.y };
      await app.drag(from, by);
      expect(await app.selection()).toEqual(
        expect.arrayContaining(['d', 'e', 'de']),
      );
      await app.call('clearSelection');
      await app.designer.evaluate((element) => {
        (element as unknown as { options: unknown }).options = {
          marquee: true,
          marqueeMode: 'contain',
        };
      });
      await app.drag(from, by);
      expect(await app.selection()).not.toContain('d');
      const count = (await app.events('marquee-end')).length;
      await app.drag(from, { x: -2, y: -2 });
      expect(await app.events('marquee-end')).toHaveLength(count);
      expect(app.errors).toEqual([]);
    });

    test('F06 selects all, inverts and clears', async ({ page }) => {
      const app = await openDesigner(page, bundler, ROW);
      await app.card('a').click();
      await page.keyboard.press('ControlOrMeta+a');
      expect(await app.selection()).toHaveLength(9);
      await page.keyboard.press('Escape');
      expect(await app.selection()).toEqual([]);
      await app.call('invertSelection');
      expect(await app.selection()).toHaveLength(9);
      await app.call('clearSelection');
      await app.designer.locator('.palette input').click();
      await page.keyboard.press('ControlOrMeta+a');
      expect(await app.selection()).toEqual([]);
    });

    test('F07 moves the focus apart from the selection', async ({ page }) => {
      const app = await openDesigner(page, bundler, ROW);
      await app.call('focus', 'a');
      await page.keyboard.press('ArrowDown');
      await expect
        .poll(() =>
          app.designer.evaluate(
            (element) =>
              (element as unknown as { focusedId: string }).focusedId,
          ),
        )
        .toBe('b');
      expect(await app.selection()).toEqual([]);
      await page.keyboard.press('Space');
      expect(await app.selection()).toEqual(['b']);
      await expect(
        app.designer.locator('[data-node-id][tabindex="0"]'),
      ).toHaveCount(1);
      expect(app.errors).toEqual([]);
    });

    test('F08 drags the selection as one', async ({ page }) => {
      const app = await openDesigner(page, bundler, ROW);
      await app.drag(await app.middle('a'), { x: 2, y: 1 });
      expect(await app.events('move-start')).toHaveLength(0);
      await app.call('select', ['a', 'b']);
      const zoom = await app.zoom();
      await app.drag(await app.middle('a'), { x: 100 * zoom, y: 40 * zoom });
      const [a, b] = [await app.step('a'), await app.step('b')];
      expect(a.position.x).toBeCloseTo(100, 0);
      expect(b.position.x - a.position.x).toBe(0);
      expect(b.position.y - a.position.y).toBe(160);
      await app.call('undo');
      expect((await app.step('b')).position).toEqual({ x: 0, y: 160 });
      expect(app.errors).toEqual([]);
    });

    test('F09 nudges, on the grid and inside the bounds', async ({ page }) => {
      const app = await openDesigner(page, bundler, ROW, {
        bounds: { x: -5, y: 0, width: 900, height: 600 },
      });
      await app.card('a').click();
      await page.keyboard.press('Alt+ArrowRight');
      await page.keyboard.press('Alt+Shift+ArrowRight');
      await expect.poll(async () => (await app.step('a')).position.x).toBe(11);
      expect(await app.call<unknown[]>('getHistory')).toHaveLength(1);
      await app.call('nudge', 'left', { large: true });
      await app.call('nudge', 'left', { large: true });
      expect((await app.step('a')).position.x).toBe(-5);
      await app.designer.evaluate((element) => {
        (element as unknown as { options: unknown }).options = {
          nudgeUsesGrid: true,
          gridSize: 20,
        };
      });
      await app.call('nudge', 'right');
      expect((await app.step('a')).position.x).toBe(0);
    });

    test('F07 draws a focus ring of at least 3 to 1', async ({ page }) => {
      const app = await openDesigner(page, bundler, ROW);
      await page.addStyleTag({
        content: readFileSync('packages/themes/dist/tokens.css', 'utf8'),
      });
      await app.call('focus', 'a');
      for (const theme of ['light', 'dark', 'high-contrast']) {
        await page.evaluate((theme) => {
          document.documentElement.dataset['warTheme'] = theme;
          document.body.style.background = 'var(--war-color-surface)';
        }, theme);
        const found = await contrast(app);
        console.log(`focus ring ${theme}: ${JSON.stringify(found)}`);
        expect(found.style).toBe('dashed');
        expect(found.onCard).toBeGreaterThanOrEqual(3);
        expect(found.onCanvas).toBeGreaterThanOrEqual(3);
      }
    });

    for (const zoom of [0.25, 4])
      test(`F04 selects with a rectangle at zoom ${zoom}`, async ({ page }) => {
        const app = await openDesigner(page, bundler, ROW, { marquee: true });
        await look(app, zoom, 200, 100);
        await expect.poll(() => app.zoom()).toBeCloseTo(zoom, 2);
        const box = (await app.card('a').boundingBox())!;
        // Outside the diagram node, which is a little larger than its card.
        const margin = zoom > 1 ? 40 : 10;
        const from = { x: box.x - margin, y: box.y - margin };
        // Under the threshold, in screen pixels at any zoom, it is a click.
        await app.drag(from, { x: 3, y: 0 });
        expect(await app.events('marquee-end')).toHaveLength(0);
        await app.drag(from, { x: 6, y: 0 });
        expect(await app.events('marquee-end')).toHaveLength(1);
        await app.drag(from, {
          x: box.width + 2 * margin,
          y: box.height + 2 * margin,
        });
        const chosen = await app.selection();
        expect(chosen).toContain('a');
        expect(chosen).not.toContain('b');
        expect(app.errors).toEqual([]);
      });

    test('F04 drops the rectangle with Escape', async ({ page }) => {
      const app = await openDesigner(page, bundler, ROW, { marquee: true });
      await app.call('select', 'c');
      const to = await app.middle('d');
      const from = await gap(app);
      await app.drag(from, { x: to.x - from.x, y: to.y - from.y }, false);
      await expect(app.designer.locator('.marquee')).toBeAttached();
      await page.keyboard.press('Escape');
      await expect(app.designer.locator('.marquee')).toHaveCount(0);
      await page.mouse.up();
      expect(await app.selection()).toEqual(['c']);
      expect(await app.events('marquee-end')).toHaveLength(0);
      expect(app.errors).toEqual([]);
    });
  });
}
