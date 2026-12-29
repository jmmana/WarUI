/** Snapping, arranging, resizing, routes, locks and order of the designer (#816), bundled. */
import { expect, test } from '@playwright/test';
import { BUNDLERS, createFlow, openDesigner } from './workflow-816-app.js';

const PAIR = createFlow(
  [
    [0, 0],
    [400, 200],
  ],
  false,
);
const MESSY = createFlow(
  [
    [0, 0],
    [260, 130],
    [610, 260],
  ],
  false,
);

for (const bundler of BUNDLERS) {
  test.describe(bundler, () => {
    test('F11 snaps a drag to the grid unless Alt is held', async ({
      page,
    }) => {
      const app = await openDesigner(page, bundler, PAIR, {
        snapToGrid: true,
        gridSize: 50,
        gridVisible: true,
      });
      const zoom = await app.zoom();
      await app.drag(await app.middle('a'), { x: 33 * zoom, y: 68 * zoom });
      expect((await app.step('a')).position).toEqual({ x: 50, y: 50 });
      await page.keyboard.down('Alt');
      await app.drag(await app.middle('a'), { x: 13 * zoom, y: 0 });
      await page.keyboard.up('Alt');
      expect((await app.step('a')).position.x).toBeCloseTo(63, 0);
      const lines = await app.designer
        .locator('war-diagram')
        .evaluate(
          (canvas) =>
            getComputedStyle(
              canvas.shadowRoot!.querySelector('svg[part="surface"]')!,
            ).backgroundImage,
        );
      expect(lines).toContain('linear-gradient');
      expect(app.errors).toEqual([]);
    });

    test('F11 hides the grid lines that would be too close', async ({
      page,
    }) => {
      const app = await openDesigner(page, bundler, PAIR, {
        gridVisible: true,
        gridSize: 20,
      });
      const spacing = (zoom: number) =>
        app.designer.evaluate(async (element, zoom) => {
          const canvas = element.shadowRoot!.querySelector('war-diagram')!;
          canvas.setViewport({ ...canvas.viewport, zoom });
          await canvas.updateComplete;
          await new Promise((done) => requestAnimationFrame(done));
          const surface = canvas.shadowRoot!.querySelector('[part~=surface]')!;
          return getComputedStyle(surface).backgroundSize;
        }, zoom);
      expect(await spacing(1)).toMatch(/^20px 20px/);
      // Twenty units are six pixels here, under the minimum of eight.
      expect(await spacing(0.3)).toMatch(/^0px 0px/);
      expect(app.errors).toEqual([]);
    });

    test('F12 shows a guide, snaps to it and says so', async ({ page }) => {
      const app = await openDesigner(page, bundler, PAIR, {
        alignmentGuides: true,
      });
      const zoom = await app.zoom();
      const start = await app.middle('a');
      await app.drag(start, { x: 397 * zoom, y: 60 * zoom }, false);
      await expect(app.designer.locator('.guide.x')).toHaveCount(1);
      await page.mouse.up();
      await expect(app.designer.locator('.guide')).toHaveCount(0);
      expect((await app.step('a')).position.x).toBeCloseTo(400, 3);
      await expect
        .poll(() =>
          page.locator('[data-war-live-region="polite"]').textContent(),
        )
        .toContain('Aligned center with Step b');
      expect(app.errors).toEqual([]);
    });

    test('F12 stays quick with 500 steps', async ({ page }) => {
      test.slow();
      const places = Array.from(
        { length: 500 },
        (_, i) => [(i % 25) * 240, Math.floor(i / 25) * 100] as const,
      );
      const flow = createFlow([...places], false);
      flow.steps.forEach((step, i) => (step['id'] = i ? `s${i}` : 'a'));
      const app = await openDesigner(page, bundler, flow, {
        alignmentGuides: true,
      });
      await app.call('select', 'a');
      const box = (await app.card('a').boundingBox())!;
      await page.mouse.move(box.x + 3, box.y + 3);
      // The mouse is not pointer 1 in every engine.
      await page.evaluate(() =>
        window.addEventListener(
          'pointerdown',
          (event) => Object.assign(window, { heldPointer: event.pointerId }),
          { capture: true, once: true },
        ),
      );
      await page.mouse.down();
      const times = await app.designer.evaluate(async (element, at) => {
        const spent: number[] = [];
        for (let i = 1; i <= 12; i++) {
          const before = performance.now();
          window.dispatchEvent(
            new PointerEvent('pointermove', {
              pointerId: (window as unknown as { heldPointer: number })
                .heldPointer,
              clientX: at.x + i * 6,
              clientY: at.y + i * 3,
            }),
          );
          type Lit = Element & { updateComplete: Promise<unknown> };
          await (element as Lit).updateComplete;
          await element.shadowRoot!.querySelector<Lit>('war-diagram')!
            .updateComplete;
          // Forces the layout the frame would pay for.
          element.getBoundingClientRect();
          void element.shadowRoot!.querySelector('.card')!.clientWidth;
          spent.push(performance.now() - before);
        }
        return spent;
      }, box);
      // The card follows the pointer while it is held.
      const moved = (await app.card('a').boundingBox())!;
      expect(moved.x - box.x).toBeGreaterThan(40);
      await page.mouse.up();
      times.sort((a, b) => a - b);
      console.log(
        `500-step drag frame, median ms (${bundler}): ${times[6]!.toFixed(1)}`,
      );
      // A frame at 60 per second, with room for a slow host.
      expect(times[6]).toBeLessThan(16);
    });

    test('F15 aligns and distributes, keeping locked steps', async ({
      page,
    }) => {
      const app = await openDesigner(page, bundler, MESSY, {
        arrangeToolbar: true,
      });
      const spread = app.designer.getByRole('button', {
        name: 'Distribute horizontally',
      });
      await app.call('select', ['a', 'b']);
      await expect(spread).toBeDisabled();
      await app.call('select', ['a', 'b', 'c']);
      await spread.click();
      expect((await app.step('b')).position.x).toBe(305);
      await app.designer.getByRole('button', { name: 'Align top' }).click();
      expect((await app.steps()).map((s) => s.position.y)).toEqual([0, 0, 0]);
      await app.call('undo');
      expect((await app.step('c')).position.y).toBe(260);
      await app.call('lock', 'b');
      await app.call('align', 'top');
      expect((await app.steps()).map((s) => s.position.y)).toEqual([
        130, 130, 130,
      ]);
      expect(app.errors).toEqual([]);
    });

    test('F16 resizes with handles and keys', async ({ page }) => {
      const app = await openDesigner(page, bundler, PAIR, {
        resizable: true,
        maxSize: { width: 400, height: 200 },
      });
      await app.card('a').click();
      const handle = app.card('a').locator('[data-handle="se"]');
      await expect(app.card('a').locator('[data-handle]')).toHaveCount(8);
      expect((await handle.boundingBox())!.width).toBeGreaterThanOrEqual(8);
      expect(
        await handle.evaluate((node) => getComputedStyle(node).cursor),
      ).toBe('nwse-resize');
      // A click on a handle starts nothing.
      await handle.click();
      expect(await app.events('resize-start')).toHaveLength(0);
      expect(await app.call<unknown[]>('getHistory')).toHaveLength(0);
      const zoom = await app.zoom();
      const centre = async () => {
        const box = (await handle.boundingBox())!;
        return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
      };
      await app.drag(await centre(), { x: 50 * zoom, y: 20 * zoom });
      expect((await app.step('a')).size!.width).toBeCloseTo(258, -0.4);
      // Far past the limits, yet inside the window.
      await app.drag(await centre(), { x: 250 * zoom, y: 0 });
      expect((await app.step('a')).size!.width).toBe(400);
      await app.drag(await centre(), { x: -380 * zoom, y: -180 * zoom });
      expect((await app.step('a')).size).toEqual({ width: 96, height: 48 });
      await page.keyboard.down('Alt');
      await app.drag(await centre(), { x: 20 * zoom, y: 0 });
      await page.keyboard.up('Alt');
      expect((await app.step('a')).size!.width).toBeCloseTo(136, -0.4);
      expect((await app.step('a')).position.x).toBeCloseTo(-20, -0.4);
      await app.call('focus', 'a');
      await page.keyboard.press('r');
      await page.keyboard.press('ArrowRight');
      await expect
        .poll(async () => (await app.step('a')).size!.width)
        .toBeCloseTo(146, -0.4);
      await page.keyboard.press('Escape');
      expect(await app.selection()).toEqual(['a']);
      expect((await app.events('resize-end')).length).toBeGreaterThan(3);
      expect(app.errors).toEqual([]);
    });

    test('F19 bends, reconnects and refuses', async ({ page }) => {
      const flow = createFlow(
        [
          [0, 0],
          [0, 240],
          [400, 240],
        ],
        false,
      );
      flow.connections = [{ id: 'ab', from: 'a', to: 'b' }];
      const app = await openDesigner(page, bundler, flow, {
        edgeEditable: true,
        reconnectable: true,
      });
      await app.call('select', 'ab');
      const bend = (key: string) =>
        app.designer.locator(`[data-bend="${key}"]`);
      const centre = async (key: string) => {
        const box = (await bend(key).boundingBox())!;
        return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
      };
      await expect(bend('mid:0')).toBeVisible();
      const path = () =>
        app.designer
          .locator('war-diagram')
          .evaluate((canvas) =>
            canvas
              .shadowRoot!.querySelector('[data-connector-id="ab"] path[d]')!
              .getAttribute('d')!,
          );
      const straight = await path();
      await app.drag(await centre('mid:0'), { x: 150, y: 0 });
      expect((await app.links())[0]!.waypoints).toHaveLength(1);
      expect(await path()).not.toBe(straight);
      await bend('way:0').focus();
      const before = (await app.links())[0]!.waypoints![0]!;
      await page.keyboard.press('Shift+ArrowRight');
      await expect
        .poll(async () => (await app.links())[0]!.waypoints![0]!.x)
        .toBe(before.x + 10);
      await expect(bend('way:0')).toBeFocused();
      await bend('way:0').dblclick();
      expect((await app.links())[0]!.waypoints).toBeUndefined();
      // Onto its own start is refused.
      const over = async (id: string) => {
        const [from, to] = [await centre('end:to'), await app.middle(id)];
        await app.drag(from, { x: to.x - from.x, y: to.y - from.y }, false);
      };
      await over('a');
      await expect(app.designer.locator('.main')).toHaveAttribute(
        'data-drop',
        'no',
      );
      await page.mouse.up();
      expect((await app.links())[0]!.to).toBe('b');
      await over('c');
      await page.mouse.up();
      expect((await app.links())[0]!.to).toBe('c');
      expect((await app.events('edge-route-change')).at(-1)).toMatchObject({
        id: 'ab',
        to: 'c',
      });
      expect(app.errors).toEqual([]);
    });

    test('F20 locks in its three modes', async ({ page }) => {
      const flow = createFlow([
        [0, 0],
        [0, 240],
      ]);
      flow.steps[0]!['locked'] = true;
      const app = await openDesigner(page, bundler, flow);
      await app.drag(await app.middle('a'), { x: 150, y: 0 });
      expect((await app.step('a')).position.x).toBe(0);
      expect(await app.selection()).toEqual(['a']);
      await expect(app.card('a')).toHaveAttribute('title', 'Step a is locked');
      await expect(app.card('a').locator('.lock')).toBeVisible();
      await expect(app.designer.locator('[data-node-id="a"]')).toHaveAttribute(
        'aria-label',
        /locked/,
      );
      const set = (lockMode: string) =>
        app.designer.evaluate((element, lockMode) => {
          (element as unknown as { options: unknown }).options = { lockMode };
        }, lockMode);
      await set('full');
      await app.call('deleteElements', ['a']);
      expect(await app.steps()).toHaveLength(2);
      await set('no-select');
      await app.call('clearSelection');
      await app.call('selectAll');
      expect(await app.selection()).not.toContain('a');
      const at = await app.middle('a');
      await page.mouse.click(at.x, at.y);
      expect(await app.selection()).toEqual([]);
      await app.call('unlock', 'a');
      expect((await app.step('a')).locked).toBe(false);
      expect(await app.events('lock-change')).toEqual([
        { ids: ['a'], locked: false },
      ]);
      expect(app.errors).toEqual([]);
    });

    test('F22 reorders what overlaps', async ({ page }) => {
      const flow = createFlow(
        [
          [0, 0],
          [90, 30],
          [180, 60],
        ],
        false,
      );
      const app = await openDesigner(page, bundler, flow);
      const top = async () => {
        const [a, b] = [await app.middle('a'), await app.middle('b')];
        return app.designer.evaluate(
          (element, at) =>
            element
              .shadowRoot!.elementsFromPoint(at.x, at.y)
              .map((e) => e.closest<HTMLElement>('.card'))
              .find(Boolean)?.dataset['place'],
          { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
        );
      };
      expect(await top()).toBe('b');
      await app.call('select', 'a');
      await app.call('bringForward');
      expect(await top()).toBe('a');
      expect((await app.step('a')).zIndex).toBe(1);
      await app.call('sendToBack');
      expect(await top()).toBe('b');
      await app.call('focus', 'a');
      await page.keyboard.press('ControlOrMeta+Shift+BracketRight');
      await expect.poll(async () => (await app.step('a')).zIndex).toBe(2);
      expect((await app.events('z-order-change')).length).toBe(3);
      await app.designer.evaluate((element) => {
        const target = element as unknown as { value: object };
        (element as unknown as { options: unknown }).options = {
          edgeLayer: 'above',
        };
        target.value = {
          ...target.value,
          connections: [{ id: 'ac', from: 'a', to: 'c' }],
        };
      });
      await expect(
        app.designer.locator('.edges-above path').first(),
      ).toBeAttached();
      expect(app.errors).toEqual([]);
    });

    test('F25 cancels gestures and restores with undo', async ({ page }) => {
      const app = await openDesigner(page, bundler, PAIR, { resizable: true });
      await app.card('a').click();
      const held = async (from: { x: number; y: number }) =>
        app.drag(from, { x: 120, y: 60 }, false);
      await held(await app.middle('a'));
      await page.keyboard.press('Escape');
      await page.mouse.up();
      expect((await app.step('a')).position).toEqual({ x: 0, y: 0 });
      expect(await app.selection()).toEqual(['a']);
      const corner = (await app
        .card('a')
        .locator('[data-handle="se"]')
        .boundingBox())!;
      await held({ x: corner.x + 5, y: corner.y + 5 });
      await page.keyboard.press('Escape');
      await page.mouse.up();
      expect((await app.step('a')).size).toBeUndefined();
      await held(await app.middle('a'));
      await app.call('cancelManipulation');
      await page.mouse.up();
      await held(await app.middle('a'));
      await app.designer.evaluate((element) => {
        const target = element as unknown as { value: object };
        target.value = { ...target.value };
      });
      await expect
        .poll(async () =>
          (await app.events('manipulation-cancel')).map((e) => e['reason']),
        )
        .toEqual(['escape', 'escape', 'api', 'external']);
      await page.mouse.up();
      await app.designer.evaluate((element) => {
        const target = element as unknown as { value: object };
        (element as unknown as { options: unknown }).options = {
          resizable: true,
          edgeEditable: true,
        };
        target.value = {
          ...target.value,
          connections: [{ id: 'ab', from: 'a', to: 'b' }],
        };
      });
      await app.call('select', 'ab');
      const bend = (await app.designer
        .locator('[data-bend="mid:0"]')
        .boundingBox())!;
      await held({ x: bend.x + 5, y: bend.y + 5 });
      await page.keyboard.press('Escape');
      await page.mouse.up();
      expect((await app.links())[0]!.waypoints).toBeUndefined();
      expect(await app.call<unknown[]>('getHistory')).toHaveLength(0);
      await app.call('select', 'a');
      await app.call('moveSelection', { x: 30, y: 0 });
      await app.call('select', 'b');
      await app.call('undo');
      expect(await app.selection()).toEqual(['a']);
      await app.call('focus', 'a');
      await page.keyboard.press('Escape');
      expect(await app.selection()).toEqual([]);
      expect(app.errors).toEqual([]);
    });
  });
}
