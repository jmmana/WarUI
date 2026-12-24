import { expect, test, type Page } from '@playwright/test';
import { BUNDLERS, loadApp, openApp, type App } from './data-view-app.js';

async function mount(page: Page, app: App, props: Record<string, unknown>, style: string): Promise<void> {
  await openApp(page, app, 'fast');
  await page.evaluate(
    ([props, style]) => {
      const element = document.createElement('war-data-view');
      element.style.cssText = style as string;
      Object.assign(element, {
        keyField: 'id',
        fieldMap: { title: 'name' },
        data: Array.from({ length: 500 }, (_, id) => ({ id, name: `Item ${id}` })),
        ...(props as Record<string, unknown>),
      });
      document.body.append(element);
    },
    [props, style] as const,
  );
}

const view = (page: Page) => page.locator('war-data-view');
const scrolled = (page: Page, side: 'scrollTop' | 'scrollLeft') =>
  page.evaluate((side) => document.querySelector('war-data-view')![side], side);
const order = (page: Page) =>
  page.evaluate(() => (document.querySelector('war-data-view') as unknown as { data: { id: number }[] }).data.map((item) => item.id));

async function grab(page: Page): Promise<void> {
  const handle = (await view(page).locator('[part="drag-handle"]').first().boundingBox())!;
  await page.mouse.move(handle.x + handle.width / 2, handle.y + handle.height / 2);
  await page.mouse.down();
}

for (const bundler of BUNDLERS) {
  test.describe(`bundled with ${bundler}, gaps against the specification`, () => {
    let editing: App;
    let paging: App;
    test.beforeAll(async () => {
      editing = await loadApp(bundler, 'editing');
      paging = await loadApp(bundler, 'paging');
    });

    test('rows drawn during auto-scroll of a virtual list take the drop', async ({ page }) => {
      await mount(page, editing, { reorderable: true, virtual: true }, 'display:block;height:300px;overflow:auto');
      await grab(page);
      const box = (await view(page).boundingBox())!;
      await page.mouse.move(box.x + 60, box.y + box.height - 3, { steps: 10 });
      // WebKit scrolls by the frame, slowly on a loaded machine.
      test.slow();
      await expect.poll(() => scrolled(page, 'scrollTop'), { timeout: 45_000 }).toBeGreaterThan(3000);
      await page.mouse.move(box.x + 60, box.y + box.height / 2, { steps: 3 });
      await page.mouse.up();
      // Row 0 was not among the first rows drawn any more: it landed far below them.
      await expect.poll(async () => (await order(page)).indexOf(0)).toBeGreaterThan(30);
    });

    test('a grid scrolls on both axes while dragging', async ({ page }) => {
      await page.setViewportSize({ width: 900, height: 700 });
      await mount(page, editing, { reorderable: true, layout: 'grid', gridColumns: 8 }, 'display:block;width:400px;height:300px;overflow:auto');
      await page.addStyleTag({ content: 'war-data-view::part(items){min-width:1600px}' });
      await grab(page);
      const box = (await view(page).boundingBox())!;
      await page.mouse.move(box.x + box.width - 4, box.y + box.height - 4, { steps: 10 });
      await expect.poll(() => scrolled(page, 'scrollLeft')).toBeGreaterThan(200);
      await expect.poll(() => scrolled(page, 'scrollTop')).toBeGreaterThan(200);
      const left = await scrolled(page, 'scrollLeft');
      await page.mouse.move(box.x + 4, box.y + 4, { steps: 10 });
      await expect.poll(() => scrolled(page, 'scrollLeft')).toBeLessThan(left);
      await page.mouse.up();
    });

    test('a dataSource with loaders only draws its pages', async ({ page }) => {
      await openApp(page, paging, 'fast');
      await page.evaluate(() => {
        const element = document.createElement('war-data-view');
        Object.assign(element, {
          keyField: 'id',
          fieldMap: { title: 'name' },
          dataSource: {
            load: ({ page: at, pageSize }: { page: number; pageSize: number }) =>
              Promise.resolve({ items: [{ id: at, name: `Page ${at} of size ${pageSize}` }], total: 100 }),
          },
        });
        document.body.append(element);
      });
      await expect(view(page).locator('[data-war-row]')).toContainText('Page 1 of size 25');
    });
  });
}

for (const bundler of BUNDLERS) {
  test(`bundled with ${bundler}, a drag keeps scrolling with the pointer outside the window`, async ({ page }) => {
    // Playwright's Firefox reports a mouse moved below the viewport with a negative clientY.
    test.skip(test.info().project.name === 'firefox', 'Firefox cannot be driven outside the viewport');
    // The app is bundled inside the test, so the whole test needs the longer limit, from the start.
    test.slow();
    const editing = await loadApp(bundler, 'editing');
    await page.setViewportSize({ width: 800, height: 320 });
    await mount(page, editing, { reorderable: true }, 'display:block;height:300px;overflow:auto');
    await grab(page);
    const box = (await view(page).boundingBox())!;
    // Captured by the drag, the pointer keeps reporting below the window.
    await page.mouse.move(box.x + 60, 460, { steps: 10 });
    await expect.poll(() => scrolled(page, 'scrollTop'), { timeout: 45_000 }).toBeGreaterThan(1500);
    await page.mouse.move(box.x + 60, box.y + box.height / 2, { steps: 3 });
    await page.mouse.up();
    await expect.poll(async () => (await order(page)).indexOf(0)).toBeGreaterThan(10);
  });
}
