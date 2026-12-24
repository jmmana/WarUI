import { expect, test } from '@playwright/test';

test('a tile of a virtual grid keeps its column and its place while scrolling', async ({ page }) => {
  // An empty page of the dev server: the fixtures already register the elements.
  await page.route('**/grid-page.html', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<!doctype html><body></body>' }),
  );
  await page.goto('/grid-page.html');
  const moved = await page.evaluate(async () => {
    const path = '/packages/components/dist/components/data-view/full.js';
    await import(/* @vite-ignore */ path);
    const view = document.createElement('war-data-view') as HTMLElement &
      Record<string, unknown> & { updateComplete: Promise<unknown> };
    view.style.cssText =
      'display:block;width:600px;height:300px;overflow:auto;--war-data-view-row-gap:20px';
    view.setAttribute('layout', 'grid');
    Object.assign(view, {
      keyField: 'id',
      fieldMap: { title: 'name' },
      virtual: true,
      data: Array.from({ length: 300 }, (_, id) => ({ id, name: `Item ${id}` })),
    });
    document.body.replaceChildren(view);
    const places = new Map<number, number>();
    const problems: string[] = [];
    const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
    for (let top = 0; top <= 2000; top += 37) {
      view.scrollTop = top;
      for (let i = 0; i < 3; i++) await frame();
      await view.updateComplete;
      const items = view.shadowRoot!.querySelector('.items')!;
      const rows = [...items.querySelectorAll('[data-war-row][data-key]')];
      const box = items.getBoundingClientRect();
      for (const row of rows) {
        const key = Number(row.getAttribute('data-key'));
        const at = row.getBoundingClientRect();
        const column = Math.round((3 * (at.left - box.left)) / box.width);
        if (column !== key % 3) problems.push(`top ${top}: item ${key} in column ${column}`);
        const place = at.top - box.top;
        const before = places.get(key);
        if (before !== undefined && Math.abs(before - place) > 2)
          problems.push(`top ${top}: item ${key} moved from ${before} to ${place}`);
        places.set(key, place);
      }
      // The window covers the whole viewport.
      const port = view.getBoundingClientRect();
      const bottom = rows.at(-1)!.getBoundingClientRect().bottom;
      if (bottom < port.bottom - 24) problems.push(`top ${top}: empty below ${bottom}`);
    }
    return problems.slice(0, 10);
  });
  expect(moved).toEqual([]);
});

test('an aligned scroll of a virtual grid reaches an item far down', async ({ page }) => {
  await page.route('**/grid-page.html', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<!doctype html><body></body>' }),
  );
  await page.goto('/grid-page.html');
  await page.evaluate(async () => {
    const path = '/packages/components/dist/components/data-view/full.js';
    await import(/* @vite-ignore */ path);
    const view = document.createElement('war-data-view') as HTMLElement &
      Record<string, unknown> & {
        updateComplete: Promise<unknown>;
        scrollToItemKey(key: number): Promise<void>;
      };
    view.style.cssText = 'display:block;width:600px;height:300px;overflow:auto';
    view.setAttribute('layout', 'grid');
    Object.assign(view, {
      keyField: 'id',
      fieldMap: { title: 'name' },
      virtual: true,
      data: Array.from({ length: 900 }, (_, id) => ({ id, name: `Item ${id}` })),
    });
    document.body.replaceChildren(view);
    await view.updateComplete;
    await view.scrollToItemKey(700);
  });
  await expect(page.locator('war-data-view [data-war-row][data-key="700"]')).toBeInViewport();
});
