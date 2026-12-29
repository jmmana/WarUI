/**
 * A large list sorted in the browser is sorted in turns (DATA-A06-F20), as an app gets
 * the element: the old order stays meanwhile, frames keep coming and the order is stable.
 */
import { expect, test } from '@playwright/test';
import { BUNDLERS, loadApp, openApp } from './data-view-app.js';

for (const bundler of BUNDLERS) {
  test(`sorting 200,000 rows keeps the page drawing (${bundler})`, async ({ page }) => {
    test.setTimeout(240_000);
    const app = await loadApp(bundler, 'virtual-engine');
    await openApp(page, app, 'fast');
    const result = await page.evaluate(async () => {
      await import(/* @vite-ignore */ '/bundled-app/war-data-view.js' as string);
      const view = document.createElement('war-data-view') as any;
      view.style.cssText = 'display:block;height:640px;width:600px;overflow:auto';
      const data = Array.from({ length: 200_000 }, (_, id) => ({ id, n: (id * 7919) % 1009, name: `Row ${id}` }));
      Object.assign(view, {
        keyField: 'id',
        fieldMap: { title: 'name' },
        virtualization: { enabled: true, itemHeight: 32 },
        data,
      });
      document.body.append(view);
      await view.updateComplete;
      await new Promise((r) => setTimeout(r, 500));
      let frames = 0;
      const count = (): void => {
        frames++;
        if (view.hasAttribute('aria-busy')) requestAnimationFrame(count);
      };
      view.sortDescriptors = [{ field: 'n', direction: 'asc' }];
      await view.updateComplete;
      const busy = view.hasAttribute('aria-busy');
      const held = view.visibleKeys().slice(0, 3);
      requestAnimationFrame(count);
      while (view.hasAttribute('aria-busy')) await new Promise((r) => setTimeout(r, 50));
      const keys = view.visibleKeys() as number[];
      const wrong = keys.filter((key, at) => {
        const before = data[keys[at - 1]!];
        return before && (before.n > data[key]!.n || (before.n === data[key]!.n && before.id > key));
      }).length;
      return { busy, held, frames, wrong, count: keys.length };
    });
    expect(result).toMatchObject({ busy: true, held: [0, 1, 2], wrong: 0, count: 200_000 });
    expect(result.frames).toBeGreaterThan(5);
  });
}
